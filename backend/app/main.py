from contextlib import asynccontextmanager
import httpx
from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import TMDB_TIMEOUT_SECONDS, get_allowed_origins, get_tmdb_api_key
from app.routes import router as api_router
from app.tmdb import TMDBServiceError


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Manage a shared httpx.AsyncClient across the FastAPI app lifecycle."""
    timeout = httpx.Timeout(TMDB_TIMEOUT_SECONDS, connect=5.0)
    async with httpx.AsyncClient(timeout=timeout) as client:
        app.state.http_client = client
        yield


def create_app() -> FastAPI:
    """Construct and configure the CineVault FastAPI application."""
    app = FastAPI(
        title="CineVault API Proxy",
        version="0.1.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=get_allowed_origins(),
        allow_credentials=True,
        allow_methods=["GET", "OPTIONS"],
        allow_headers=["*"],
    )

    @app.exception_handler(TMDBServiceError)
    async def tmdb_error_handler(_request: Request, exc: TMDBServiceError) -> JSONResponse:
        return JSONResponse(status_code=exc.status_code, content={"detail": exc.message})

    @app.exception_handler(Exception)
    async def unhandled_error_handler(_request: Request, _exc: Exception) -> JSONResponse:
        return JSONResponse(
            status_code=500,
            content={"detail": "An unexpected internal error occurred."},
        )

    @app.get("/api/health")
    async def health_check() -> dict[str, str | bool]:
        return {
            "status": "ok",
            "tmdb_configured": get_tmdb_api_key() is not None,
        }

    app.include_router(api_router)
    return app


app = create_app()
