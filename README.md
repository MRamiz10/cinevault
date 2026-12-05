# CineVault

CineVault is a fast, dark-mode movie and TV discovery web application powered by a Python FastAPI backend and a React + TypeScript frontend. It lets users browse trending titles, filter by genre, watch official YouTube trailers in-app, and track a persistent personal watchlist backed by SQLite without ever exposing `TMDB_API_KEY` to the browser.

## Key Features

- **Weekly Hero Showcase**: Highlights the #1 trending movie of the week with backdrop artwork, rating, synopsis, and one-click trailer playback.
- **Curated Discovery & Genre Filtering**: Browse Trending Movies, Trending TV Shows, and Top Rated rows, or filter across Action, Comedy, Drama, Sci-Fi, Thriller, and Animation with automatic Movie/TV genre ID mapping.
- **Debounced Live Search**: Search across movies and TV shows via `/api/search` with automatic cancellation of stale requests and filtered non-media (`person`) results.
- **Detail Modal & Embedded Trailers**: Inspect release metadata, genres, top 5 cast members, and official YouTube trailers (`youtube-nocookie.com`) without leaving the app.
- **Persistent SQLite Watchlist**: Add titles, toggle between **To Watch** and **Watched**, and filter your saved library via REST endpoints backed by `backend/cinevault.db`.

## Tech Stack

- **Frontend**: React, TypeScript, Vite, Tailwind CSS, Lucide React
- **Backend**: Python, FastAPI, `httpx`, Pydantic, `python-dotenv`
- **Database**: SQLite (Python built-in `sqlite3`)
- **Data Source**: TMDB API v3

## Architecture Summary

```text
Browser (React + Vite :5173)
  │
  │  HTTP requests only to http://localhost:8000/api/*
  ▼
FastAPI Backend (:8000)
  ├── /api/trending, /api/genres, /api/discover, /api/search, /api/details
  │     └── Reads TMDB_API_KEY from backend/.env and proxies TMDB API v3 via httpx
  └── /api/watchlist (GET, POST, PATCH, DELETE)
        └── Persists watchlist items in backend/cinevault.db via sqlite3
```

The React frontend never communicates with TMDB directly and contains no API secrets (`TMDB_API_KEY` stays strictly inside `backend/.env`, which is gitignored). All discovery endpoints (`frontend/src/lib/api.ts`) and watchlist operations (`frontend/src/lib/watchlist.ts`) talk exclusively to the local FastAPI server, which injects `TMDB_API_KEY` server-side, normalizes Movie vs. TV schemas, translates upstream timeouts/errors into clean HTTP responses, and stores watchlist state locally in SQLite (`backend/cinevault.db`).

## Screenshots

![CineVault Hero](docs/screenshot.png)

## Local Setup

### Prerequisites

- Python 3.11+
- Node.js 18+ and npm
- A free [TMDB API v3 key](https://developer.themoviedb.org/docs/getting-started)

### 1. Backend Setup (`/backend`)

1. Navigate to the backend directory and create a virtual environment:

   ```bash
   cd backend
   python -m venv venv
   ```

   Activate the virtual environment:
   - **macOS / Linux**:
     ```bash
     source venv/bin/activate
     ```
   - **Windows (PowerShell)**:
     ```powershell
     .\venv\Scripts\Activate.ps1
     ```

2. Install Python dependencies:

   ```bash
   pip install -r requirements.txt
   ```

3. Configure environment variables from `.env.example`:
   - **macOS / Linux**:
     ```bash
     cp .env.example .env
     ```
   - **Windows (PowerShell)**:
     ```powershell
     Copy-Item .env.example .env
     ```
   Open `backend/.env` and set your TMDB API key:
   ```env
   TMDB_API_KEY=your_tmdb_api_key_here
   ALLOWED_ORIGINS=http://localhost:5173,http://127.0.0.1:5173
   ```

4. Start the FastAPI server (SQLite `backend/cinevault.db` is initialized automatically on startup):

   ```bash
   uvicorn app.main:app --reload --port 8000
   ```

   *(Optional)* Run the backend test suite:

   ```bash
   pytest -v
   ```

### 2. Frontend Setup (`/frontend`)

1. In a new terminal, navigate to the frontend directory and install dependencies:

   ```bash
   cd frontend
   npm install
   ```

2. Start the Vite development server:

   ```bash
   npm run dev
   ```

3. Open [http://localhost:5173](http://localhost:5173) in your browser.

---

## Attribution

This product uses the TMDB API but is not endorsed or certified by TMDB.
