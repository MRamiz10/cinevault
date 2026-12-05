# Requirements: CineVault

**Defined:** 2026-12-03
**Core Value:** Users can discover movies and TV shows, watch official trailers in-app, and track a persistent personal watchlist through a clean, ad-free dark-mode interface without ever exposing `TMDB_API_KEY` to the browser.

## v1 Requirements

### Backend Proxy & API Resilience

- [x] **API-01**: Backend loads `TMDB_API_KEY` from `/backend/.env` securely, validates configuration, and never exposes the key in responses or `/frontend`
- [x] **API-02**: FastAPI configures `CORSMiddleware` for Vite dev origins (`http://localhost:5173`, `http://127.0.0.1:5173`, configurable via `ALLOWED_ORIGINS`)
- [x] **API-03**: Backend exposes `/api/trending` and `/api/discover` returning normalized movie/TV items (including #1 trending movie of the week for Hero Banner) and supporting genre filtering across Movie and TV genre IDs
- [x] **API-04**: Backend exposes `/api/search?q=...` querying TMDB multi-search with `include_adult=false`, filtering out `person` entries, and validating empty/whitespace queries cleanly
- [x] **API-05**: Backend exposes `/api/details/{media_type}/{id}` returning synopsis, rating, release date, genres, top 5 cast, and best official YouTube trailer key (prioritizing `site="YouTube"`, `official=true`, `type="Trailer"`, falling back to `"Teaser"`, or `null`)
- [x] **API-06**: Backend uses a lifespan-managed `httpx.AsyncClient` with explicit timeouts and maps TMDB timeouts, rate limits, upstream failures, and invalid inputs to clean HTTP error codes (no raw 500 tracebacks)

### Frontend Discovery & Media Playback

- [x] **DISC-01**: Frontend centralizes all backend calls in `frontend/src/lib/api.ts` targeting `http://localhost:8000/api/...` with typed contracts and zero `TMDB_API_KEY` references
- [x] **DISC-02**: Hero Banner displays the #1 trending movie of the week with backdrop (or gradient fallback when null), title, overview, rating (`NR` if 0), and "Watch Trailer" action (gracefully disabled/handled if no trailer)
- [x] **DISC-03**: Responsive dark-mode browse grids display Trending Movies, Trending TV Shows, and Top Rated with a genre filter bar (Action, Comedy, Drama, Sci-Fi, Thriller, Animation)
- [x] **DISC-04**: Poster cards render TMDB posters with a styled dark-mode placeholder fallback when `poster_path` is null or image loading fails
- [x] **DISC-05**: Debounced live search bar in the header queries `/api/search?q=...`, cancels stale in-flight requests via `AbortController`, and shows clear loading and empty states
- [x] **DISC-06**: Detail Modal displays synopsis, rating, release date, genres, top 5 cast (with avatar fallback), embedded `youtube-nocookie.com` trailer (unmounted on close, fallback message when unavailable), and keyboard/backdrop close support

### Watchlist & Quality Gates

- [x] **WLST-01**: `frontend/src/lib/watchlist.ts` manages `localStorage` persistence keyed by composite `(media_type, id)` with defensive `JSON.parse`/schema recovery and `QuotaExceededError` handling
- [x] **WLST-02**: User can add/remove items and toggle `"To Watch"` / `"Watched"` status from both Detail Modal and Watchlist view (marking an unsaved item as Watched adds it as `"watched"`)
- [x] **WLST-03**: Dedicated "My Watchlist" tab displays saved items from `localStorage`, filterable by "All", "To Watch", and "Watched", with empty-state guidance
- [x] **QUAL-01**: All React components remain modular and under 200 lines per file, polished and audited via `/hallmark`, with TMDB footer attribution `"This product uses the TMDB API but is not endorsed or certified by TMDB."`
- [ ] **QUAL-02**: End-to-end verification passes all `SPEC.md` acceptance checks with zero browser console errors and zero unhandled FastAPI tracebacks

## v2 Requirements

### Persistence & Personalization

- **PERS-01**: Migrate personal Watchlist from browser `localStorage` to `/backend` SQLite persistence
- **PERS-02**: Add user ratings, personal notes, and custom lists

### Discovery Enhancements

- **DISC-07**: Infinite scroll / pagination ("Load More") on search and discover grids
- **DISC-08**: Watch provider availability badges (where to stream by region)

## Out of Scope

| Feature | Reason |
|---------|--------|
| User accounts, login, or cloud sync | Explicitly excluded from v1 in `SPEC.md` |
| Full video hosting or pirated streams | Official YouTube trailers only per `SPEC.md` |
| Comments, social sharing, recommendation engine | Explicitly excluded from v1 in `SPEC.md` |

## Traceability

| Requirement | Phase | Status |
|-------------|-------|--------|
| API-01 | Phase 1 | Complete |
| API-02 | Phase 1 | Complete |
| API-03 | Phase 1 | Complete |
| API-04 | Phase 1 | Complete |
| API-05 | Phase 1 | Complete |
| API-06 | Phase 1 | Complete |
| DISC-01 | Phase 2 | Complete |
| DISC-02 | Phase 2 | Complete |
| DISC-03 | Phase 2 | Complete |
| DISC-04 | Phase 2 | Complete |
| DISC-05 | Phase 2 | Complete |
| DISC-06 | Phase 2 | Complete |
| WLST-01 | Phase 3 | Complete |
| WLST-02 | Phase 3 | Complete |
| WLST-03 | Phase 3 | Complete |
| QUAL-01 | Phase 3 | Complete |
| QUAL-02 | Phase 3 | Blocked (interactive browser MCP tools disabled) |

**Coverage:**
- v1 requirements: 17 total
- Mapped to phases: 17
- Unmapped: 0 ✓

---
*Requirements defined: 2026-12-03*
*Last updated: 2026-12-03 after initial definition*
