<!-- GSD:project-start source:PROJECT.md -->

## Project

**CineVault**

CineVault is a fast, dark-mode movie and TV discovery web application backed by a Python FastAPI proxy to the TMDB API v3 and a React + TypeScript + Vite + Tailwind CSS frontend. Users can browse trending movies, trending TV shows, and top-rated titles, filter by genre, run debounced live search across movies and TV shows, watch official embedded YouTube trailers inside a detail modal, and maintain a personal Watchlist ("To Watch" / "Watched") persisted in browser `localStorage`.

**Core Value:** Users can discover movies and TV shows, watch official trailers in-app, and track a persistent personal watchlist through a clean, ad-free dark-mode interface without ever exposing `TMDB_API_KEY` to the browser.

### Constraints

- **Tech stack**: React + TypeScript + Vite + Tailwind CSS (frontend); Python + FastAPI + `httpx` + `python-dotenv` (backend) — specified in `SPEC.md`
- **Security**: `TMDB_API_KEY` must never appear in `/frontend` or git history — `/backend/.env` gitignored
- **Code organization**: React components under 200 lines; API calls in `frontend/src/lib/api.ts`; `localStorage` logic in `frontend/src/lib/watchlist.ts`
- **Design**: Use `/hallmark` skill for frontend UI design, layout polish, and visual auditing
- **Attribution**: Footer must include `"This product uses the TMDB API but is not endorsed or certified by TMDB."`

<!-- GSD:project-end -->

<!-- GSD:stack-start source:STACK.md -->

## Technology Stack

Technology stack not yet documented. Will populate after codebase mapping or first phase.
<!-- GSD:stack-end -->

<!-- GSD:conventions-start source:CONVENTIONS.md -->

## Conventions

Conventions not yet established. Will populate as patterns emerge during development.
<!-- GSD:conventions-end -->

<!-- GSD:architecture-start source:ARCHITECTURE.md -->

## Architecture

Architecture not yet mapped. Follow existing patterns found in the codebase.
<!-- GSD:architecture-end -->

<!-- GSD:skills-start source:skills/ -->

## Project Skills

No project skills found. Add skills to any of: `.agents/skills/`, `.agents/skills/`, `.cursor/skills/`, `.github/skills/`, or `.codex/skills/` with a `SKILL.md` index file.
<!-- GSD:skills-end -->

<!-- GSD:workflow-start source:GSD defaults -->

## GSD Workflow Enforcement

Before using Edit, Write, or other file-changing tools, start work through a GSD command so planning artifacts and execution context stay in sync.

Use these entry points:
- `/gsd-fast` for a trivial task inline, with no subagents and no PLAN.md
- `/gsd-quick` for small fixes, doc updates, and ad-hoc tasks
- `/gsd-debug` for investigation and bug fixing
- `/gsd-execute-phase` for planned phase work

Do not make direct repo edits outside a GSD workflow unless the user explicitly asks to bypass it.
<!-- GSD:workflow-end -->

<!-- GSD:profile-start -->

## Developer Profile

> Profile not yet configured. Run `/gsd-profile-user` to generate your developer profile.
> This section is managed by `generate-claude-profile` -- do not edit manually.
<!-- GSD:profile-end -->
