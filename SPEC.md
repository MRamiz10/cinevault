# Project Spec: CineVault (Movie & TV Discovery + Watchlist)

## 1. Problem
Streaming catalogs are scattered across platforms. Users need one fast, dark-mode interface to browse trending movies and TV shows, filter by genre, watch official trailers, and maintain a personal watchlist without ads or clutter.

## 2. Tech Stack
- Frontend: React + TypeScript + Vite + Tailwind CSS (dark mode default).
- Backend: Python + FastAPI + `httpx` + `python-dotenv` (acts as a secure proxy to TMDB so the API key never touches the browser).
- Data Source: TMDB API v3 (free tier, with required TMDB attribution in the footer).
- Persistence: Browser `localStorage` for the personal Watchlist and Watched status (keeps v1 simple; upgradeable to SQLite in v2).

## 3. Core Architecture & Security
- Folder structure: `/frontend` (React/Vite) and `/backend` (FastAPI).
- Backend reads `TMDB_API_KEY` from `/backend/.env`.
- `/backend/.env` MUST be listed in `.gitignore`.
- Frontend ONLY calls `http://localhost:8000/api/...` and never calls TMDB directly.

## 4. Core Features (v1)
1. **Hero Banner:** Displays the #1 trending movie of the week with backdrop image, title, overview, rating, and a "Watch Trailer" button.
2. **Browse Rows & Genre Filter:** Responsive poster grid for Trending Movies, Trending TV Shows, and Top Rated, plus a genre filter bar (Action, Comedy, Drama, Sci-Fi, Thriller, Animation).
3. **Live Search:** Debounced search bar in the header that queries `/api/search?q=...` and shows matching movies and TV shows with posters and release years.
4. **Detail Modal + Trailer Player:** Clicking any poster opens a modal with synopsis, rating, release date, genres, cast (top 5), an embedded YouTube official trailer (if available), and an "Add to Watchlist" / "Mark as Watched" toggle.
5. **My Watchlist View:** Dedicated tab showing saved items, filterable by "To Watch" and "Watched", persisted in `localStorage`.

## 5. Out of Scope (v1)
- User accounts, login, or cloud sync.
- Hosting or pirating full video streams (official YouTube trailers only).
- Comments, social sharing, or recommendation algorithms.

## 6. Code Constraints
- Use the `/hallmark` skill for frontend UI design, layout polish, and visual auditing.
- Keep React components modular and under 200 lines per file.
- Separate API client calls (`frontend/src/lib/api.ts`) and `localStorage` helpers (`frontend/src/lib/watchlist.ts`) from UI components.
- Backend must handle TMDB timeouts and invalid queries cleanly with proper HTTP status codes (no raw 500 crashes).
- Include TMDB attribution text in the footer: "This product uses the TMDB API but is not endorsed or certified by TMDB."

## 7. Acceptance Criteria
- Searching "Inception" returns Inception with its poster, release year, and rating.
- Clicking a movie opens the detail modal and plays the embedded YouTube trailer without leaving the app.
- Adding a movie to the Watchlist and refreshing the browser keeps it in the "My Watchlist" tab.
- Searching the `/frontend` folder for `TMDB_API_KEY` returns zero results.
- Zero console errors in the browser and zero unhandled tracebacks in the FastAPI terminal.