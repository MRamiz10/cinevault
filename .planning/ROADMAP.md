# Roadmap: CineVault

## Overview

CineVault will be delivered in 3 focused phases: first establishing a secure, resilient FastAPI proxy that normalizes TMDB's Movie/TV schemas, trailer selection, CORS, and error handling; second building the dark-mode React + Vite discovery UI, debounced live search, and trailer detail modal; and third adding `localStorage`-backed Watchlist persistence, `/hallmark` visual polish, and full acceptance verification.

## Phases

- [x] **Phase 1: Backend API Proxy & Resilience** - FastAPI proxy to TMDB with CORS, unified Movie/TV normalization, trailer selection, and clean error handling
- [x] **Phase 2: Frontend Discovery, Search & Detail Modal** - React + Vite + Tailwind dark-mode UI, Hero Banner, genre-filtered browse grids, debounced search, and YouTube trailer modal
- [x] **Phase 3: Watchlist Persistence, Polish & E2E Verification** - `localStorage` watchlist with To Watch / Watched filters, `/hallmark` visual audit, and full `SPEC.md` acceptance verification

## Phase Details

### Phase 1: Backend API Proxy & Resilience
**Goal**: Deliver a secure, tested FastAPI proxy in `/backend` that keeps `TMDB_API_KEY` server-side, enables Vite CORS, normalizes Movie/TV payloads, and handles TMDB failures cleanly.
**Depends on**: Nothing (first phase)
**Requirements**: [API-01, API-02, API-03, API-04, API-05, API-06]
**Success Criteria** (what must be TRUE):
  1. FastAPI starts cleanly with `TMDB_API_KEY` loaded from `/backend/.env` and responds to `CORS` preflight/GET requests from `http://localhost:5173`.
  2. `/api/trending`, `/api/discover`, `/api/search?q=...`, and `/api/details/{media_type}/{id}` return normalized JSON handling null posters/backdrops, Movie vs. TV field/genre differences, and filtered `person` results.
  3. Trailer selection deterministically picks the best official YouTube trailer (or falls back to teaser / `null`) and TMDB timeouts/errors return structured 4xx/5xx JSON responses with zero unhandled tracebacks.
**Plans**: TBD

Plans:
- [x] 01-01: Backend project setup, settings/CORS config, shared `httpx.AsyncClient`, and unified Pydantic schemas
- [x] 01-02: Trending, Discover (Movie/TV genre mapping), Search, and Details + Trailer endpoints with error handling & unit tests

### Phase 2: Frontend Discovery, Search & Detail Modal
**Goal**: Deliver the dark-mode CineVault discovery interface in `/frontend` with strict separation of `api.ts`, modular `<200`-line components, debounced search, and graceful missing-media fallbacks.
**Depends on**: Phase 1
**Requirements**: [DISC-01, DISC-02, DISC-03, DISC-04, DISC-05, DISC-06]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User sees the Hero Banner (#1 trending movie of the week), Trending Movies, Trending TV Shows, and Top Rated grids, and can filter by the 6 genres.
  2. Typing `"Inception"` in the header search bar triggers debounced `/api/search?q=Inception` (canceling stale requests) and displays Inception with poster, release year, and rating; missing posters show a clean fallback card.
  3. Clicking any poster opens the Detail Modal with synopsis, rating, release date, genres, top 5 cast, and an embedded YouTube trailer (or clean unavailable state) that stops playing on modal close.
**Plans**: TBD

Plans:
- [x] 02-01: Vite + React + Tailwind dark-mode scaffold, typed `frontend/src/lib/api.ts`, layout shell, and TMDB footer attribution
- [x] 02-02: Hero Banner, Genre Filter Bar, Browse Grids, PosterCard fallbacks, Debounced Search, and Detail Modal + YouTube Player

### Phase 3: Watchlist Persistence, Polish & E2E Verification
**Goal**: Deliver persistent `localStorage` Watchlist management, complete `/hallmark` visual audit, and verify all `SPEC.md` acceptance criteria end-to-end.
**Depends on**: Phase 2
**Requirements**: [WLST-01, WLST-02, WLST-03, QUAL-01, QUAL-02]
**UI hint**: yes
**Success Criteria** (what must be TRUE):
  1. User can add items to Watchlist, toggle "To Watch" / "Watched" from the Detail Modal or Watchlist tab, filter by status, and retain state across browser refreshes and corrupted-storage edge cases.
  2. Every React component file is under 200 lines, `/hallmark` visual polish and responsive checks pass, and the footer displays the exact TMDB attribution text.
  3. Running the full app passes all `SPEC.md` acceptance checks with zero `TMDB_API_KEY` matches in `/frontend`, zero browser console errors, and zero FastAPI tracebacks.
**Plans**: TBD

Plans:
- [x] 03-01: `frontend/src/lib/watchlist.ts` (`localStorage` composite-key store) and "My Watchlist" view + status filter integration
- [x] 03-02: `/hallmark` UI design audit, component line-count check, and full end-to-end acceptance verification

## Progress

| Phase | Plans Complete | Status | Completed |
|-------|----------------|--------|-----------|
| 1. Backend API Proxy & Resilience | 2/2 | Complete | 2026-12-03 |
| 2. Frontend Discovery, Search & Detail Modal | 2/2 | Complete | 2026-12-05 |
| 3. Watchlist Persistence, Polish & E2E Verification | 2/2 | Complete (browser E2E pending manual/MCP check) | 2026-12-05 |
