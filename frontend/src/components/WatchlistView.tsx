import { useState } from "react";
import type { MediaItem } from "../lib/api";
import type { WatchlistItem } from "../lib/watchlist";
import { MediaGrid } from "./MediaGrid";

type WatchlistFilter = "all" | "to_watch" | "watched";

interface WatchlistViewProps {
  items: WatchlistItem[];
  toWatchCount: number;
  watchedCount: number;
  onSelectItem: (item: MediaItem) => void;
  onBrowseClick: () => void;
}

export function WatchlistView({
  items,
  toWatchCount,
  watchedCount,
  onSelectItem,
  onBrowseClick,
}: WatchlistViewProps) {
  const [filter, setFilter] = useState<WatchlistFilter>("all");

  const filteredItems = items.filter((item) =>
    filter === "all" ? true : item.status === filter
  );

  const filterTabs: { id: WatchlistFilter; label: string; count: number }[] = [
    { id: "all", label: "All Saved", count: items.length },
    { id: "to_watch", label: "To Watch", count: toWatchCount },
    { id: "watched", label: "Watched", count: watchedCount },
  ];

  const emptyCopy =
    items.length === 0
      ? {
          title: "Your watchlist is empty",
          message:
            "Save movies and TV shows from Browse or Search to keep track of what to watch next.",
          resetLabel: "Browse trending titles",
          onReset: onBrowseClick,
        }
      : filter === "to_watch"
        ? {
            title: "Nothing left in To Watch",
            message:
              "Every saved title is marked as Watched, or switch to All Saved to review them.",
            resetLabel: "Show all saved",
            onReset: () => setFilter("all"),
          }
        : {
            title: "No watched titles yet",
            message:
              "Open any title and click Mark as Watched to track what you have already seen.",
            resetLabel: "Show all saved",
            onReset: () => setFilter("all"),
          };

  return (
    <div className="container space-y-8 py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div className="space-y-2">
          <h1>My Watchlist</h1>
          <p className="text-sm" style={{ color: "var(--color-muted)" }}>
            Saved locally in this browser across reloads.
          </p>
        </div>

        <div
          role="group"
          aria-label="Filter watchlist by status"
          className="flex flex-wrap items-center gap-2"
        >
          {filterTabs.map((tab) => (
            <button
              key={tab.id}
              type="button"
              data-active={filter === tab.id}
              onClick={() => setFilter(tab.id)}
              className="cv-chip inline-flex items-center gap-2"
            >
              <span>{tab.label}</span>
              <span className="num text-xs opacity-80">{tab.count}</span>
            </button>
          ))}
        </div>
      </div>

      <MediaGrid
        title={
          filter === "all"
            ? "Saved Titles"
            : filter === "to_watch"
              ? "To Watch"
              : "Watched"
        }
        items={filteredItems}
        loading={false}
        error={null}
        emptyTitle={emptyCopy.title}
        emptyMessage={emptyCopy.message}
        onReset={emptyCopy.onReset}
        resetLabel={emptyCopy.resetLabel}
        getWatchStatus={(mediaType, id) =>
          items.find((entry) => entry.media_type === mediaType && entry.id === id)?.status
        }
        onSelectItem={onSelectItem}
      />
    </div>
  );
}
