import os
from pathlib import Path
from dotenv import load_dotenv

BACKEND_DIR = Path(__file__).resolve().parent.parent
ENV_PATH = BACKEND_DIR / ".env"

load_dotenv(dotenv_path=ENV_PATH, override=False)

TMDB_BASE_URL = "https://api.themoviedb.org/3"
TMDB_IMAGE_BASE = "https://image.tmdb.org/t/p"
TMDB_TIMEOUT_SECONDS = 10.0

DEFAULT_ALLOWED_ORIGINS = [
    "http://localhost:5173",
    "http://127.0.0.1:5173",
]

# Curated genres from SPEC.md with distinct TMDB Movie vs. TV genre IDs.
FEATURED_GENRES = [
    {"id": 28, "name": "Action", "movie_genre_id": 28, "tv_genre_id": 10759},
    {"id": 35, "name": "Comedy", "movie_genre_id": 35, "tv_genre_id": 35},
    {"id": 18, "name": "Drama", "movie_genre_id": 18, "tv_genre_id": 18},
    {"id": 878, "name": "Sci-Fi", "movie_genre_id": 878, "tv_genre_id": 10765},
    {"id": 53, "name": "Thriller", "movie_genre_id": 53, "tv_genre_id": 9648},
    {"id": 16, "name": "Animation", "movie_genre_id": 16, "tv_genre_id": 16},
]

GENRE_MAPPING_BY_ID = {genre["id"]: genre for genre in FEATURED_GENRES}


def get_tmdb_api_key() -> str | None:
    """Return configured TMDB API key, or None if unset or left as placeholder."""
    load_dotenv(dotenv_path=ENV_PATH, override=False)
    raw = os.getenv("TMDB_API_KEY", "").strip()
    if not raw or raw == "your_key_here":
        return None
    return raw


def get_allowed_origins() -> list[str]:
    """Return CORS allowed origins from env or safe local Vite defaults."""
    raw = os.getenv("ALLOWED_ORIGINS", "").strip()
    if not raw:
        return DEFAULT_ALLOWED_ORIGINS
    origins = [origin.strip() for origin in raw.split(",") if origin.strip()]
    return origins or DEFAULT_ALLOWED_ORIGINS
