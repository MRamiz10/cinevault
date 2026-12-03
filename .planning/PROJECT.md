# CineVault

## What This Is

CineVault is a fast, dark-mode movie and TV discovery web application backed by a Python FastAPI proxy to the TMDB API v3 and a React + TypeScript + Vite + Tailwind CSS frontend. Users can browse trending movies, trending TV shows, and top-rated titles, filter by genre, run debounced live search across movies and TV shows, watch official embedded YouTube trailers inside a detail modal, and maintain a personal Watchlist ("To Watch" / "Watched") persisted in browser `localStorage`.

## Core Value

Users can discover movies and TV shows, watch official trailers in-app, and track a persistent personal watchlist through a clean, ad-free dark-mode interface without ever exposing `TMDB_API_KEY` to the browser.

## Requirements

### Validated

(None yet — ship to validate)

### Active

- [ ] FastAPI backend proxy in `/backend` reading `TMDB_API_KEY` from `/backend/.env` with `CORSMiddleware`, `httpx.AsyncClient`, and clean error handling (no raw 500s)
- [ ] Hero Banner displaying the #1 trending movie of the week with backdrop (or gradient fallback), title, overview, rating, and "Watch Trailer" action
- [ ] Responsive browse grids for Trending Movies, Trending TV Shows, and Top Rated with genre filter bar (Action, Comedy, Drama, Sci-Fi, Thriller, Animation) handling Movie vs. TV genre ID differences
- [ ] Debounced live search (`/api/search?q=...`) filtering out non-title (`person`) results, canceling stale in-flight requests, and handling missing posters
- [ ] Detail modal with synopsis, rating, release date, genres, top 5 cast, embedded YouTube official trailer (with missing-trailer fallback), and Watchlist / Watched toggles
- [ ] "My Watchlist" tab persisted in `localStorage` keyed by `(media_type, id)` with "To Watch" and "Watched" filters
- [ ] Modular React components (<200 lines per file), separated `api.ts` and `watchlist.ts`, `/hallmark` visual polish, and required TMDB footer attribution

### Out of Scope

- User accounts, login, or cloud sync — v1 uses browser `localStorage` only (SQLite/cloud deferred to v2)
- Hosting or streaming full movies/episodes — official YouTube trailers only
- Comments, social sharing, or recommendation algorithms — keep v1 focused on discovery and personal tracking

## Context

- Source specification: `SPEC.md` in repository root.
- Architecture split: `/frontend` (React + TypeScript + Vite + Tailwind CSS, port 5173) and `/backend` (FastAPI + `httpx` + `python-dotenv`, port 8000).
- Security boundary: `TMDB_API_KEY` stays strictly in `/backend/.env` (gitignored); frontend only calls `http://localhost:8000/api/...`.
- Spec review surfaced key edge cases to handle during execution: Vite↔FastAPI CORS, missing `poster_path`/`backdrop_path`, missing/non-YouTube/non-official trailers, Movie vs. TV schema & genre ID mismatches, TMDB ID collisions across `movie`/`tv`, search race conditions (`AbortController`), TMDB timeouts/rate limits, and defensive `localStorage` parsing.

## Constraints

- **Tech stack**: React + TypeScript + Vite + Tailwind CSS (frontend); Python + FastAPI + `httpx` + `python-dotenv` (backend) — specified in `SPEC.md`
- **Security**: `TMDB_API_KEY` must never appear in `/frontend` or git history — `/backend/.env` gitignored
- **Code organization**: React components under 200 lines; API calls in `frontend/src/lib/api.ts`; `localStorage` logic in `frontend/src/lib/watchlist.ts`
- **Design**: Use `/hallmark` skill for frontend UI design, layout polish, and visual auditing
- **Attribution**: Footer must include `"This product uses the TMDB API but is not endorsed or certified by TMDB."`

## Key Decisions

| Decision | Rationale | Outcome |
|----------|-----------|---------|
| 3-phase vertical delivery (Backend Proxy → Frontend Discovery & Modal → Watchlist & Polish/QA) | Isolates TMDB API normalization & CORS security first, then builds core discovery UX, then completes persistence and E2E verification | — Pending |
| Composite `(media_type, id)` keys everywhere | TMDB IDs collide between movies and TV shows (e.g., `movie:550` vs `tv:550`) | — Pending |
| `youtube-nocookie.com` embed + unmount on modal close | Privacy-enhanced embed and prevents background audio playback after closing modal | — Pending |

## Evolution

This document evolves at phase transitions and milestone boundaries.

**After each phase transition** (via `/gsd-transition`):
1. Requirements invalidated? → Move to Out of Scope with reason
2. Requirements validated? → Move to Validated with phase reference
3. New requirements emerged? → Add to Active
4. Decisions to log? → Add to Key Decisions
5. "What This Is" still accurate? → Update if drifted

**After each milestone** (via `/gsd-complete-milestone`):
1. Full review of all sections
2. Core Value check — still the right priority?
3. Audit Out of Scope — reasons still valid?
4. Update Context with current state

---
*Last updated: 2026-12-03 after initialization from SPEC.md*
