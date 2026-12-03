import asyncio
from typing import Literal
import httpx
from fastapi import APIRouter, HTTPException, Query, Request

from app.config import FEATURED_GENRES, GENRE_MAPPING_BY_ID
from app.schemas import (
    DiscoverResponse,
    GenreOption,
    GenresResponse,
    MediaDetails,
    MediaItem,
    MediaType,
    SearchResponse,
    TmdbGenre,
    TrendingResponse,
)
from app.tmdb import (
    TMDBServiceError,
    build_hero_item,
    normalize_media_details,
    normalize_media_item,
    tmdb_get,
)

router = APIRouter(prefix="/api", tags=["tmdb"])


def _get_http_client(request: Request) -> httpx.AsyncClient:
    return request.app.state.http_client


def _normalize_list(results: list[dict], fallback_type: MediaType | None = None) -> list[MediaItem]:
    items: list[MediaItem] = []
    for entry in results:
        normalized = normalize_media_item(entry, fallback_type=fallback_type)
        if normalized is not None:
            items.append(normalized)
    return items


@router.get("/trending", response_model=TrendingResponse)
async def get_trending(request: Request) -> TrendingResponse:
    """Return #1 weekly trending hero movie, trending movies, trending TV, and top rated."""
    client = _get_http_client(request)
    movies_raw, tv_raw, top_movies_raw, top_tv_raw = await asyncio.gather(
        tmdb_get(client, "/trending/movie/week"),
        tmdb_get(client, "/trending/tv/week"),
        tmdb_get(client, "/movie/top_rated"),
        tmdb_get(client, "/tv/top_rated"),
    )

    trending_movies = _normalize_list(movies_raw.get("results") or [], fallback_type="movie")
    trending_tv = _normalize_list(tv_raw.get("results") or [], fallback_type="tv")

    top_movies = _normalize_list(top_movies_raw.get("results") or [], fallback_type="movie")
    top_tv = _normalize_list(top_tv_raw.get("results") or [], fallback_type="tv")
    top_rated = sorted(
        [*top_movies[:10], *top_tv[:10]],
        key=lambda item: item.vote_average,
        reverse=True,
    )

    hero = None
    if trending_movies:
        lead = trending_movies[0]
        try:
            videos_raw = await tmdb_get(client, f"/movie/{lead.id}/videos")
            videos = videos_raw.get("results") or []
        except TMDBServiceError:
            videos = []
        hero = build_hero_item(lead, videos)

    return TrendingResponse(
        hero=hero,
        trending_movies=trending_movies,
        trending_tv=trending_tv,
        top_rated=top_rated,
    )


@router.get("/genres", response_model=GenresResponse)
async def get_genres(request: Request) -> GenresResponse:
    """Return curated CineVault genres along with TMDB movie and TV genre lists."""
    client = _get_http_client(request)
    movie_genres_raw, tv_genres_raw = await asyncio.gather(
        tmdb_get(client, "/genre/movie/list"),
        tmdb_get(client, "/genre/tv/list"),
    )

    return GenresResponse(
        genres=[GenreOption(**g) for g in FEATURED_GENRES],
        movie_genres=[
            TmdbGenre(id=g["id"], name=g["name"])
            for g in (movie_genres_raw.get("genres") or [])
            if isinstance(g.get("id"), int) and isinstance(g.get("name"), str)
        ],
        tv_genres=[
            TmdbGenre(id=g["id"], name=g["name"])
            for g in (tv_genres_raw.get("genres") or [])
            if isinstance(g.get("id"), int) and isinstance(g.get("name"), str)
        ],
    )


@router.get("/discover", response_model=DiscoverResponse)
async def discover_by_genre(
    request: Request,
    genre_id: int = Query(..., gt=0, description="TMDB or curated genre ID"),
    media_type: Literal["all", "movie", "tv"] = Query("all"),
    page: int = Query(1, ge=1, le=500),
) -> DiscoverResponse:
    """Discover movies and/or TV shows filtered by genre, mapping Movie vs. TV IDs cleanly."""
    client = _get_http_client(request)
    mapped = GENRE_MAPPING_BY_ID.get(genre_id)
    movie_genre_id = mapped["movie_genre_id"] if mapped else genre_id
    tv_genre_id = mapped["tv_genre_id"] if mapped else genre_id

    common_params = {"sort_by": "popularity.desc", "include_adult": "false", "page": page}

    if media_type == "movie":
        raw = await tmdb_get(client, "/discover/movie", {**common_params, "with_genres": movie_genre_id})
        results = _normalize_list(raw.get("results") or [], fallback_type="movie")
        total_pages = int(raw.get("total_pages") or 1)
    elif media_type == "tv":
        raw = await tmdb_get(client, "/discover/tv", {**common_params, "with_genres": tv_genre_id})
        results = _normalize_list(raw.get("results") or [], fallback_type="tv")
        total_pages = int(raw.get("total_pages") or 1)
    else:
        movie_raw, tv_raw = await asyncio.gather(
            tmdb_get(client, "/discover/movie", {**common_params, "with_genres": movie_genre_id}),
            tmdb_get(client, "/discover/tv", {**common_params, "with_genres": tv_genre_id}),
        )
        movie_items = _normalize_list(movie_raw.get("results") or [], fallback_type="movie")
        tv_items = _normalize_list(tv_raw.get("results") or [], fallback_type="tv")
        results = sorted([*movie_items, *tv_items], key=lambda item: item.popularity, reverse=True)
        total_pages = max(int(movie_raw.get("total_pages") or 1), int(tv_raw.get("total_pages") or 1))

    return DiscoverResponse(
        genre_id=genre_id,
        media_type=media_type,
        page=page,
        total_pages=total_pages,
        results=results,
    )


@router.get("/search", response_model=SearchResponse)
async def search_titles(
    request: Request,
    q: str = Query(..., min_length=1, max_length=200, description="Search query"),
    page: int = Query(1, ge=1, le=500),
) -> SearchResponse:
    """Search movies and TV shows via TMDB multi-search, filtering out people."""
    cleaned = q.strip()
    if not cleaned:
        raise HTTPException(status_code=400, detail="Query parameter 'q' must not be empty.")

    client = _get_http_client(request)
    raw = await tmdb_get(
        client,
        "/search/multi",
        {"query": cleaned, "include_adult": "false", "page": page},
    )
    results = _normalize_list(raw.get("results") or [])

    return SearchResponse(
        query=cleaned,
        page=page,
        total_pages=int(raw.get("total_pages") or 1),
        total_results=int(raw.get("total_results") or len(results)),
        results=results,
    )


@router.get("/details/{media_type}/{item_id}", response_model=MediaDetails)
async def get_details(
    request: Request,
    media_type: MediaType,
    item_id: int,
) -> MediaDetails:
    """Return metadata, top 5 cast, and best official YouTube trailer key for a movie or TV show."""
    if item_id <= 0:
        raise HTTPException(status_code=422, detail="Item ID must be a positive integer.")

    client = _get_http_client(request)
    raw = await tmdb_get(
        client,
        f"/{media_type}/{item_id}",
        {"append_to_response": "credits,videos"},
    )
    return normalize_media_details(raw, media_type=media_type)
