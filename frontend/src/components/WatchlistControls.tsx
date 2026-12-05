import { Bookmark, BookmarkCheck, Check, Eye } from "lucide-react";
import type { MediaItem } from "../lib/api";
import type { WatchlistItem } from "../lib/watchlist";

interface WatchlistControlsProps {
  item: MediaItem;
  entry: WatchlistItem | undefined;
  onToggleWatchlist: (item: MediaItem) => void;
  onToggleWatched: (item: MediaItem) => void;
}

export function WatchlistControls({
  item,
  entry,
  onToggleWatchlist,
  onToggleWatched,
}: WatchlistControlsProps) {
  const inWatchlist = Boolean(entry);
  const isWatched = entry?.status === "watched";

  return (
    <div className="flex flex-wrap items-center gap-3">
      <button
        type="button"
        aria-pressed={inWatchlist}
        onClick={() => onToggleWatchlist(item)}
        className={`cv-btn ${inWatchlist ? "cv-btn--primary" : "cv-btn--secondary"}`}
      >
        {inWatchlist ? (
          <BookmarkCheck className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Bookmark className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{inWatchlist ? "In Watchlist" : "Add to Watchlist"}</span>
      </button>

      <button
        type="button"
        aria-pressed={isWatched}
        onClick={() => onToggleWatched(item)}
        className="cv-btn cv-btn--secondary"
        style={
          isWatched
            ? {
                borderColor: "var(--color-success)",
                backgroundColor: "color-mix(in oklab, var(--color-success) 12%, var(--color-paper-2))",
                color: "var(--color-success)",
              }
            : undefined
        }
      >
        {isWatched ? (
          <Check className="h-4 w-4" aria-hidden="true" />
        ) : (
          <Eye className="h-4 w-4" aria-hidden="true" />
        )}
        <span>{isWatched ? "Watched" : "Mark as Watched"}</span>
      </button>
    </div>
  );
}
