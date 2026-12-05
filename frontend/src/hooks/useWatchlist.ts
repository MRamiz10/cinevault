import { useCallback, useEffect, useState } from "react";
import type { MediaItem, MediaType } from "../lib/api";
import {
  findWatchlistEntry,
  loadWatchlist,
  removeFromWatchlist,
  subscribeToWatchlist,
  toggleWatchedStatus,
  toggleWatchlistItem,
  type WatchlistItem,
} from "../lib/watchlist";

export function useWatchlist() {
  const [items, setItems] = useState<WatchlistItem[]>(() => loadWatchlist());

  useEffect(() => {
    return subscribeToWatchlist(() => {
      setItems(loadWatchlist());
    });
  }, []);

  const getEntry = useCallback(
    (mediaType: MediaType, id: number) => findWatchlistEntry(items, mediaType, id),
    [items]
  );

  const toggleWatchlist = useCallback((item: MediaItem) => {
    setItems(toggleWatchlistItem(item));
  }, []);

  const toggleWatched = useCallback((item: MediaItem) => {
    setItems(toggleWatchedStatus(item));
  }, []);

  const removeItem = useCallback((mediaType: MediaType, id: number) => {
    setItems(removeFromWatchlist(mediaType, id));
  }, []);

  const toWatchCount = items.filter((i) => i.status === "to_watch").length;
  const watchedCount = items.filter((i) => i.status === "watched").length;

  return {
    items,
    toWatchCount,
    watchedCount,
    getEntry,
    toggleWatchlist,
    toggleWatched,
    removeItem,
  };
}
