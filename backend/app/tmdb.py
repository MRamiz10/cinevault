from typing import Any
import httpx

from app.config import (
    TMDB_BASE_URL,
    TMDB_IMAGE_BASE,
    get_tmdb_api_key,
)
from app.schemas import (
    CastMember,
    HeroItem,
    MediaDetails,
    MediaItem,
    MediaType,
    TmdbGenre,
)


class TMDBServiceError(Exception):
    """Structured error raised when TMDB config or upstream calls fail."""

    def __init__(self, status_code: int, message: str) -> None:
        self.status_code = status_code
        self.message = message
        super().__init__(message)


def build_image_url(path: str | None, size: str) -> str | None:
    """Build a full TMDB CDN image URL, returning None if path is missing."""
    if not path:
        return None
    return f"{TMDB_IMAGE_BASE}/{size}{path}"


def extract_release_year(date_str: str | None) -> str | None:
    """Extract 4-digit year from a YYYY-MM-DD date string."""
    if not date_str or len(date_str) < 4:
        return None
    return date_str[:4]


def select_youtube_trailer(videos: list[dict[str, Any]]) -> str | None:
    """Pick the best YouTube trailer key: official Trailer -> Trailer -> official Teaser -> Teaser."""
    youtube_videos = [
        v for v in videos if v.get("site") == "YouTube" and isinstance(v.get("key"), str) and v["key"].strip()
    ]
    if not youtube_videos:
        return None

    priorities = (
        lambda v: v.get("type") == "Trailer" and bool(v.get("official")),
        lambda v: v.get("type") == "Trailer",
        lambda v: v.get("type") == "Teaser" and bool(v.get("official")),
        lambda v: v.get("type") == "Teaser",
    )
    for matcher in priorities:
        for video in youtube_videos:
            if matcher(video):
                return video["key"].strip()
    return None


def normalize_media_item(raw: dict[str, Any], fallback_type: MediaType | None = None) -> MediaItem | None:
    """Normalize a raw TMDB movie or TV item; return None for unsupported types like 'person'."""
    media_type = raw.get("media_type") or fallback_type
    if media_type not in ("movie", "tv"):
        return None

    item_id = raw.get("id")
    if not isinstance(item_id, int):
        return None

    title = (raw.get("title") if media_type == "movie" else raw.get("name")) or raw.get("title") or raw.get("name") or "Untitled"
    release_date = raw.get("release_date") if media_type == "movie" else raw.get("first_air_date")
    poster_path = raw.get("poster_path")
    backdrop_path = raw.get("backdrop_path")

    return MediaItem(
        id=item_id,
        media_type=media_type,
        title=title,
        overview=raw.get("overview") or "",
        poster_path=poster_path,
        backdrop_path=backdrop_path,
        poster_url=build_image_url(poster_path, "w500"),
        backdrop_url=build_image_url(backdrop_path, "w1280"),
        release_date=release_date or None,
        release_year=extract_release_year(release_date),
        vote_average=round(float(raw.get("vote_average") or 0.0), 1),
        popularity=float(raw.get("popularity") or 0.0),
        genre_ids=[gid for gid in (raw.get("genre_ids") or []) if isinstance(gid, int)],
    )


def normalize_media_details(raw: dict[str, Any], media_type: MediaType) -> MediaDetails:
    """Normalize TMDB /{media_type}/{id}?append_to_response=credits,videos payload."""
    title = (raw.get("title") if media_type == "movie" else raw.get("name")) or "Untitled"
    release_date = raw.get("release_date") if media_type == "movie" else raw.get("first_air_date")
    poster_path = raw.get("poster_path")
    backdrop_path = raw.get("backdrop_path")

    runtime = raw.get("runtime")
    if runtime is None and media_type == "tv":
        ep_runtimes = raw.get("episode_run_time") or []
        runtime = ep_runtimes[0] if ep_runtimes else None

    raw_cast = (raw.get("credits") or {}).get("cast") or []
    cast = [
        CastMember(
            id=member["id"],
            name=member.get("name") or "Unknown",
            character=member.get("character") or "",
            profile_path=member.get("profile_path"),
            profile_url=build_image_url(member.get("profile_path"), "w185"),
        )
        for member in raw_cast[:5]
        if isinstance(member.get("id"), int)
    ]

    raw_videos = (raw.get("videos") or {}).get("results") or []
    trailer_key = select_youtube_trailer(raw_videos)
    trailer_url = f"https://www.youtube-nocookie.com/embed/{trailer_key}" if trailer_key else None

    genres = [
        TmdbGenre(id=g["id"], name=g["name"])
        for g in (raw.get("genres") or [])
        if isinstance(g.get("id"), int) and isinstance(g.get("name"), str)
    ]

    return MediaDetails(
        id=raw["id"],
        media_type=media_type,
        title=title,
        overview=raw.get("overview") or "",
        poster_path=poster_path,
        backdrop_path=backdrop_path,
        poster_url=build_image_url(poster_path, "w500"),
        backdrop_url=build_image_url(backdrop_path, "w1280"),
        release_date=release_date or None,
        release_year=extract_release_year(release_date),
        vote_average=round(float(raw.get("vote_average") or 0.0), 1),
        vote_count=int(raw.get("vote_count") or 0),
        runtime=runtime if isinstance(runtime, int) else None,
        number_of_seasons=raw.get("number_of_seasons") if media_type == "tv" else None,
        genres=genres,
        cast=cast,
        trailer_key=trailer_key,
        trailer_url=trailer_url,
    )


def build_hero_item(item: MediaItem, videos: list[dict[str, Any]]) -> HeroItem:
    """Enrich the #1 trending movie with an optional YouTube trailer key."""
    trailer_key = select_youtube_trailer(videos)
    trailer_url = f"https://www.youtube-nocookie.com/embed/{trailer_key}" if trailer_key else None
    return HeroItem(
        **item.model_dump(),
        trailer_key=trailer_key,
        trailer_url=trailer_url,
    )


async def tmdb_get(
    client: httpx.AsyncClient,
    path: str,
    params: dict[str, Any] | None = None,
) -> dict[str, Any]:
    """Perform a GET request against TMDB API v3 with clean error translation."""
    api_key = get_tmdb_api_key()
    if not api_key:
        raise TMDBServiceError(
            status_code=503,
            message="TMDB_API_KEY is not configured. Add your key to backend/.env and restart or retry.",
        )

    query_params: dict[str, Any] = {"api_key": api_key, "language": "en-US"}
    if params:
        query_params.update(params)

    url = f"{TMDB_BASE_URL}{path}"
    try:
        response = await client.get(url, params=query_params)
    except httpx.TimeoutException as exc:
        raise TMDBServiceError(504, "TMDB request timed out. Please try again.") from exc
    except httpx.RequestError as exc:
        raise TMDBServiceError(502, "Unable to reach TMDB upstream service.") from exc

    if response.status_code in (401, 403):
        raise TMDBServiceError(503, "TMDB API authentication failed. Verify TMDB_API_KEY in backend/.env.")
    if response.status_code == 404:
        raise TMDBServiceError(404, "Requested movie or TV show was not found on TMDB.")
    if response.status_code == 429:
        raise TMDBServiceError(429, "TMDB rate limit exceeded. Please wait a moment and retry.")
    if response.status_code >= 400:
        raise TMDBServiceError(502, f"TMDB returned upstream status {response.status_code}.")

    try:
        return response.json()
    except ValueError as exc:
        raise TMDBServiceError(502, "TMDB returned invalid JSON.") from exc
