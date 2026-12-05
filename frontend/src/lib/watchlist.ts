import type { MediaItem, MediaType } from "./api";

export type WatchStatus = "to_watch" | "watched";

export interface WatchlistItem extends MediaItem {
  status: WatchStatus;
  added_at: string;
}

const STORAGE_KEY = "cinevault_watchlist_v1";
const CHANGE_EVENT = "cinevault-watchlist-change";

export function makeWatchlistKey(mediaType: MediaType, id: number): string {
  return `${mediaType}:${id}`;
}

function isValidEntry(raw: unknown): raw is WatchlistItem {
  if (!raw || typeof raw !== "object") {
    return false;
  }
  const obj = raw as Record<string, unknown>;
  return (
    typeof obj.id === "number" &&
    Number.isFinite(obj.id) &&
    (obj.media_type === "movie" || obj.media_type === "tv") &&
    typeof obj.title === "string" &&
    (obj.status === "to_watch" || obj.status === "watched")
  );
}

export function loadWatchlist(): WatchlistItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) {
      return [];
    }
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) {
      return [];
    }
    return parsed.filter(isValidEntry);
  } catch {
    return [];
  }
}

function saveWatchlist(items: WatchlistItem[]): WatchlistItem[] {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    window.dispatchEvent(new CustomEvent(CHANGE_EVENT));
  } catch {
    // Ignore storage quota or private-mode errors safely
  }
  return items;
}

export function findWatchlistEntry(
  items: WatchlistItem[],
  mediaType: MediaType,
  id: number
): WatchlistItem | undefined {
  return items.find((item) => item.media_type === mediaType && item.id === id);
}

export function toMediaSnapshot(item: MediaItem): MediaItem {
  return {
    id: item.id,
    media_type: item.media_type,
    title: item.title,
    overview: item.overview ?? "",
    poster_path: item.poster_path ?? null,
    backdrop_path: item.backdrop_path ?? null,
    poster_url: item.poster_url ?? null,
    backdrop_url: item.backdrop_url ?? null,
    release_date: item.release_date ?? null,
    release_year: item.release_year ?? null,
    vote_average: typeof item.vote_average === "number" ? item.vote_average : 0,
    popularity: typeof item.popularity === "number" ? item.popularity : 0,
    genre_ids: Array.isArray(item.genre_ids) ? item.genre_ids : [],
  };
}

export function addToWatchlist(
  item: MediaItem,
  status: WatchStatus = "to_watch"
): WatchlistItem[] {
  const current = loadWatchlist();
  const key = makeWatchlistKey(item.media_type, item.id);
  const existing = current.find(
    (entry) => makeWatchlistKey(entry.media_type, entry.id) === key
  );

  if (existing) {
    const updated = current.map((entry) =>
      makeWatchlistKey(entry.media_type, entry.id) === key
        ? { ...entry, status }
        : entry
    );
    return saveWatchlist(updated);
  }

  const nextEntry: WatchlistItem = {
    ...toMediaSnapshot(item),
    status,
    added_at: new Date().toISOString(),
  };
  return saveWatchlist([nextEntry, ...current]);
}

export function removeFromWatchlist(
  mediaType: MediaType,
  id: number
): WatchlistItem[] {
  const key = makeWatchlistKey(mediaType, id);
  const next = loadWatchlist().filter(
    (entry) => makeWatchlistKey(entry.media_type, entry.id) !== key
  );
  return saveWatchlist(next);
}

export function toggleWatchlistItem(item: MediaItem): WatchlistItem[] {
  const current = loadWatchlist();
  if (findWatchlistEntry(current, item.media_type, item.id)) {
    return removeFromWatchlist(item.media_type, item.id);
  }
  return addToWatchlist(item, "to_watch");
}

export function toggleWatchedStatus(item: MediaItem): WatchlistItem[] {
  const current = loadWatchlist();
  const existing = findWatchlistEntry(current, item.media_type, item.id);
  if (!existing) {
    return addToWatchlist(item, "watched");
  }
  const nextStatus: WatchStatus =
    existing.status === "watched" ? "to_watch" : "watched";
  return addToWatchlist(item, nextStatus);
}

export function subscribeToWatchlist(listener: () => void): () => void {
  const handleStorage = (event: StorageEvent) => {
    if (event.key === null || event.key === STORAGE_KEY) {
      listener();
    }
  };
  window.addEventListener(CHANGE_EVENT, listener);
  window.addEventListener("storage", handleStorage);
  return () => {
    window.removeEventListener(CHANGE_EVENT, listener);
    window.removeEventListener("storage", handleStorage);
  };
}
