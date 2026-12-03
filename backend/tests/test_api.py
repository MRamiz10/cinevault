import httpx
import pytest
from fastapi.testclient import TestClient

from app.main import create_app


def _make_mock_client(handler):
    transport = httpx.MockTransport(handler)
    return httpx.AsyncClient(transport=transport)


@pytest.fixture()
def configured_key(monkeypatch):
    monkeypatch.setenv("TMDB_API_KEY", "test_valid_key_123")


def test_health_and_cors(monkeypatch):
    monkeypatch.setenv("TMDB_API_KEY", "your_key_here")
    app = create_app()
    with TestClient(app) as client:
        resp = client.get("/api/health", headers={"Origin": "http://localhost:5173"})
        assert resp.status_code == 200
        assert resp.json() == {"status": "ok", "tmdb_configured": False}
        assert resp.headers.get("access-control-allow-origin") == "http://localhost:5173"


def test_missing_api_key_returns_503(monkeypatch):
    monkeypatch.setenv("TMDB_API_KEY", "your_key_here")
    app = create_app()
    with TestClient(app) as client:
        resp = client.get("/api/trending")
        assert resp.status_code == 503
        assert "TMDB_API_KEY" in resp.json()["detail"]


def test_trending_normalizes_hero_and_lists(configured_key):
    def handler(request: httpx.Request) -> httpx.Response:
        path = request.url.path
        if path == "/3/trending/movie/week":
            return httpx.Response(200, json={
                "results": [
                    {
                        "id": 27205,
                        "title": "Inception",
                        "overview": "Dream heist",
                        "poster_path": None,
                        "backdrop_path": "/backdrop.jpg",
                        "release_date": "2010-07-15",
                        "vote_average": 8.367,
                        "popularity": 99.5,
                        "genre_ids": [28, 878],
                    }
                ]
            })
        if path == "/3/trending/tv/week":
            return httpx.Response(200, json={
                "results": [
                    {
                        "id": 1399,
                        "name": "Game of Thrones",
                        "overview": "Seven kingdoms",
                        "poster_path": "/got.jpg",
                        "backdrop_path": None,
                        "first_air_date": "2011-04-17",
                        "vote_average": 8.4,
                        "popularity": 120.0,
                        "genre_ids": [18],
                    }
                ]
            })
        if path in ("/3/movie/top_rated", "/3/tv/top_rated"):
            return httpx.Response(200, json={"results": []})
        if path == "/3/movie/27205/videos":
            return httpx.Response(200, json={
                "results": [
                    {"site": "Vimeo", "type": "Trailer", "official": True, "key": "vimeo1"},
                    {"site": "YouTube", "type": "Teaser", "official": True, "key": "teaser1"},
                    {"site": "YouTube", "type": "Trailer", "official": True, "key": "YoHD9XEInc0"},
                ]
            })
        return httpx.Response(404, json={})

    app = create_app()
    with TestClient(app) as client:
        app.state.http_client = _make_mock_client(handler)
        resp = client.get("/api/trending")

    assert resp.status_code == 200
    data = resp.json()
    assert data["hero"]["title"] == "Inception"
    assert data["hero"]["poster_url"] is None
    assert data["hero"]["backdrop_url"] == "https://image.tmdb.org/t/p/w1280/backdrop.jpg"
    assert data["hero"]["trailer_key"] == "YoHD9XEInc0"
    assert data["trending_tv"][0]["media_type"] == "tv"
    assert data["trending_tv"][0]["release_year"] == "2011"


def test_genres_and_discover_maps_tv_genre_ids(configured_key):
    seen_tv_genres = []

    def handler(request: httpx.Request) -> httpx.Response:
        path = request.url.path
        if path == "/3/genre/movie/list":
            return httpx.Response(200, json={"genres": [{"id": 878, "name": "Science Fiction"}]})
        if path == "/3/genre/tv/list":
            return httpx.Response(200, json={"genres": [{"id": 10765, "name": "Sci-Fi & Fantasy"}]})
        if path == "/3/discover/movie":
            return httpx.Response(200, json={"total_pages": 1, "results": [
                {"id": 1, "title": "Dune", "overview": "", "popularity": 80.0}
            ]})
        if path == "/3/discover/tv":
            seen_tv_genres.append(request.url.params.get("with_genres"))
            return httpx.Response(200, json={"total_pages": 2, "results": [
                {"id": 2, "name": "Severance", "overview": "", "popularity": 95.0}
            ]})
        return httpx.Response(404, json={})

    app = create_app()
    with TestClient(app) as client:
        app.state.http_client = _make_mock_client(handler)
        genres_resp = client.get("/api/genres")
        discover_resp = client.get("/api/discover?genre_id=878")

    assert genres_resp.status_code == 200
    assert len(genres_resp.json()["genres"]) == 6
    assert discover_resp.status_code == 200
    assert seen_tv_genres == ["10765"]
    assert [r["title"] for r in discover_resp.json()["results"]] == ["Severance", "Dune"]


def test_search_filters_person_and_rejects_whitespace(configured_key):
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={
            "total_pages": 1,
            "total_results": 2,
            "results": [
                {"id": 99, "media_type": "person", "name": "Christopher Nolan"},
                {"id": 27205, "media_type": "movie", "title": "Inception", "release_date": "2010-07-15", "vote_average": 8.4},
            ],
        })

    app = create_app()
    with TestClient(app) as client:
        app.state.http_client = _make_mock_client(handler)
        bad = client.get("/api/search?q=%20%20%20")
        ok = client.get("/api/search?q=Inception")

    assert bad.status_code == 400
    assert ok.status_code == 200
    results = ok.json()["results"]
    assert len(results) == 1
    assert results[0]["title"] == "Inception"
    assert results[0]["release_year"] == "2010"


def test_details_limits_top_5_cast_and_handles_missing_trailer(configured_key):
    def handler(request: httpx.Request) -> httpx.Response:
        return httpx.Response(200, json={
            "id": 550,
            "title": "Fight Club",
            "overview": "First rule.",
            "release_date": "1999-10-15",
            "vote_average": 8.4,
            "vote_count": 1000,
            "runtime": 139,
            "genres": [{"id": 18, "name": "Drama"}],
            "credits": {
                "cast": [{"id": i, "name": f"Actor {i}", "character": f"Role {i}"} for i in range(1, 8)]
            },
            "videos": {"results": [{"site": "Vimeo", "type": "Trailer", "official": True, "key": "nope"}]},
        })

    app = create_app()
    with TestClient(app) as client:
        app.state.http_client = _make_mock_client(handler)
        resp = client.get("/api/details/movie/550")
        bad_type = client.get("/api/details/person/550")

    assert resp.status_code == 200
    data = resp.json()
    assert len(data["cast"]) == 5
    assert data["trailer_key"] is None
    assert bad_type.status_code == 422


def test_tmdb_timeout_maps_to_504(configured_key):
    def handler(request: httpx.Request) -> httpx.Response:
        raise httpx.ReadTimeout("timed out", request=request)

    app = create_app()
    with TestClient(app) as client:
        app.state.http_client = _make_mock_client(handler)
        resp = client.get("/api/search?q=Inception")

    assert resp.status_code == 504
    assert "timed out" in resp.json()["detail"].lower()
