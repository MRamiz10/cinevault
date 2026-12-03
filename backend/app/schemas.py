from typing import Literal
from pydantic import BaseModel

MediaType = Literal["movie", "tv"]


class MediaItem(BaseModel):
    """Normalized movie or TV summary card returned by list endpoints."""

    id: int
    media_type: MediaType
    title: str
    overview: str
    poster_path: str | None = None
    backdrop_path: str | None = None
    poster_url: str | None = None
    backdrop_url: str | None = None
    release_date: str | None = None
    release_year: str | None = None
    vote_average: float = 0.0
    popularity: float = 0.0
    genre_ids: list[int] = []


class HeroItem(MediaItem):
    """#1 trending movie of the week enriched with optional trailer metadata."""

    trailer_key: str | None = None
    trailer_url: str | None = None


class TrendingResponse(BaseModel):
    """Response payload for GET /api/trending."""

    hero: HeroItem | None = None
    trending_movies: list[MediaItem]
    trending_tv: list[MediaItem]
    top_rated: list[MediaItem]


class GenreOption(BaseModel):
    """Curated genre option supporting both Movie and TV TMDB genre IDs."""

    id: int
    name: str
    movie_genre_id: int
    tv_genre_id: int


class TmdbGenre(BaseModel):
    """Raw TMDB genre entry."""

    id: int
    name: str


class GenresResponse(BaseModel):
    """Response payload for GET /api/genres."""

    genres: list[GenreOption]
    movie_genres: list[TmdbGenre] = []
    tv_genres: list[TmdbGenre] = []


class DiscoverResponse(BaseModel):
    """Response payload for GET /api/discover."""

    genre_id: int
    media_type: Literal["all", "movie", "tv"]
    page: int
    total_pages: int
    results: list[MediaItem]


class SearchResponse(BaseModel):
    """Response payload for GET /api/search."""

    query: str
    page: int
    total_pages: int
    total_results: int
    results: list[MediaItem]


class CastMember(BaseModel):
    """Top cast entry for a movie or TV show."""

    id: int
    name: str
    character: str
    profile_path: str | None = None
    profile_url: str | None = None


class MediaDetails(BaseModel):
    """Full detail payload for GET /api/details/{media_type}/{id}."""

    id: int
    media_type: MediaType
    title: str
    overview: str
    poster_path: str | None = None
    backdrop_path: str | None = None
    poster_url: str | None = None
    backdrop_url: str | None = None
    release_date: str | None = None
    release_year: str | None = None
    vote_average: float = 0.0
    vote_count: int = 0
    runtime: int | None = None
    number_of_seasons: int | None = None
    genres: list[TmdbGenre] = []
    cast: list[CastMember] = []
    trailer_key: str | None = None
    trailer_url: str | None = None
