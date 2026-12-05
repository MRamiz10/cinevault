import { AlertCircle, RefreshCw } from "lucide-react";
import type { MediaItem, MediaType } from "../lib/api";
import type { WatchStatus } from "../lib/watchlist";
import { PosterCard } from "./PosterCard";

interface MediaGridProps {
  title: string;
  items: MediaItem[];
  loading: boolean;
  error: string | null;
  onRetry?: () => void;
  emptyTitle?: string;
  emptyMessage?: string;
  onReset?: () => void;
  resetLabel?: string;
  getWatchStatus?: (mediaType: MediaType, id: number) => WatchStatus | undefined;
  onSelectItem: (item: MediaItem) => void;
}

export function MediaGrid({
  title,
  items,
  loading,
  error,
  onRetry,
  emptyTitle = "No titles available",
  emptyMessage = "Nothing matched the current view.",
  onReset,
  resetLabel = "Reset filter",
  getWatchStatus,
  onSelectItem,
}: MediaGridProps) {
  return (
    <section className="space-y-5">
      <div className="flex flex-wrap items-baseline justify-between gap-3">
        <h2>{title}</h2>
        {!loading && !error && items.length > 0 && (
          <span className="num text-sm" style={{ color: "var(--color-muted)" }}>
            {items.length} {items.length === 1 ? "title" : "titles"}
          </span>
        )}
      </div>

      {loading && (
        <div className="cv-poster-grid" aria-label={`Loading ${title}`}>
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="cv-skeleton aspect-[2/3] w-full" />
          ))}
        </div>
      )}

      {!loading && error && (
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5"
          style={{
            backgroundColor: "var(--color-paper-2)",
            borderColor: "var(--color-rule)",
          }}
        >
          <div className="flex items-start gap-3">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0" style={{ color: "var(--color-error)" }} aria-hidden="true" />
            <div className="space-y-1">
              <p className="font-medium" style={{ color: "var(--color-ink)" }}>
                Unable to load {title.toLowerCase()}
              </p>
              <p className="text-sm" style={{ color: "var(--color-muted)" }}>
                {error}
              </p>
            </div>
          </div>

          {onRetry && (
            <button type="button" onClick={onRetry} className="cv-btn cv-btn--secondary">
              <RefreshCw className="h-4 w-4" aria-hidden="true" />
              <span>Retry</span>
            </button>
          )}
        </div>
      )}

      {!loading && !error && items.length === 0 && (
        <div
          className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-6"
          style={{
            backgroundColor: "var(--color-paper-2)",
            borderColor: "var(--color-rule)",
          }}
        >
          <div className="space-y-1">
            <p className="font-medium" style={{ color: "var(--color-ink)" }}>{emptyTitle}</p>
            <p className="text-sm" style={{ color: "var(--color-muted)" }}>{emptyMessage}</p>
          </div>

          {onReset && (
            <button type="button" onClick={onReset} className="cv-btn cv-btn--secondary">
              {resetLabel}
            </button>
          )}
        </div>
      )}

      {!loading && !error && items.length > 0 && (
        <div className="cv-poster-grid">
          {items.map((item) => (
            <PosterCard
              key={`${item.media_type}-${item.id}`}
              item={item}
              watchStatus={getWatchStatus?.(item.media_type, item.id)}
              onSelect={onSelectItem}
            />
          ))}
        </div>
      )}
    </section>
  );
}
