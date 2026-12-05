import { useState } from "react";
import { Film, Star, Tv } from "lucide-react";
import type { MediaItem } from "../lib/api";
import type { WatchStatus } from "../lib/watchlist";

interface PosterCardProps {
  item: MediaItem;
  watchStatus?: WatchStatus;
  onSelect: (item: MediaItem) => void;
}

export function PosterCard({ item, watchStatus, onSelect }: PosterCardProps) {
  const [imgFailed, setImgFailed] = useState(false);
  const showPlaceholder = !item.poster_url || imgFailed;
  const ratingText = item.vote_average > 0 ? item.vote_average.toFixed(1) : "NR";
  const TypeIcon = item.media_type === "tv" ? Tv : Film;

  return (
    <button
      type="button"
      onClick={() => onSelect(item)}
      className="cv-poster-card"
    >
      <div className="relative aspect-[2/3] w-full overflow-hidden">
        {showPlaceholder ? (
          <div className="cv-poster-fallback flex h-full w-full flex-col items-center justify-center gap-3 p-4 text-center">
            <TypeIcon className="h-8 w-8" aria-hidden="true" />
            <span className="text-sm font-medium line-clamp-2" style={{ color: "var(--color-ink-2)" }}>
              {item.title}
            </span>
            <span className="text-xs" style={{ color: "var(--color-muted)" }}>
              Poster unavailable
            </span>
          </div>
        ) : (
          <img
            src={item.poster_url!}
            alt={`${item.title} poster`}
            onError={() => setImgFailed(true)}
            className="h-full w-full object-cover"
          />
        )}

        {watchStatus && (
          <span
            className="absolute right-2 top-2 rounded-full border px-2.5 py-0.5 text-xs font-medium"
            style={{
              backgroundColor:
                watchStatus === "watched"
                  ? "var(--color-accent)"
                  : "var(--color-paper)",
              borderColor:
                watchStatus === "watched"
                  ? "var(--color-accent)"
                  : "var(--color-rule)",
              color:
                watchStatus === "watched"
                  ? "var(--color-accent-ink)"
                  : "var(--color-ink)",
            }}
          >
            {watchStatus === "watched" ? "Watched" : "Saved"}
          </span>
        )}
      </div>

      <div className="flex flex-1 flex-col justify-between gap-2 p-3.5">
        <h3 className="line-clamp-1 text-base font-medium" style={{ color: "var(--color-ink)" }}>
          {item.title}
        </h3>

        <div
          className="flex items-center justify-between gap-2 text-xs"
          style={{ color: "var(--color-muted)" }}
        >
          <span className="num">{item.release_year ?? "TBA"}</span>

          <div className="flex items-center gap-2">
            <span>{item.media_type === "tv" ? "TV" : "Movie"}</span>
            <span className="inline-flex items-center gap-1 num" style={{ color: "var(--color-ink-2)" }}>
              <Star className="h-3.5 w-3.5" style={{ color: "var(--color-accent)" }} aria-hidden="true" />
              <span>{ratingText}</span>
            </span>
          </div>
        </div>
      </div>
    </button>
  );
}
