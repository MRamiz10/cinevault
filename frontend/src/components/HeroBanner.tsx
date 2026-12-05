import { Info, Play, Star } from "lucide-react";
import type { HeroItem } from "../lib/api";

interface HeroBannerProps {
  hero: HeroItem | null;
  loading: boolean;
  onWatchTrailer: (hero: HeroItem) => void;
  onOpenDetails: (hero: HeroItem) => void;
}

export function HeroBanner({
  hero,
  loading,
  onWatchTrailer,
  onOpenDetails,
}: HeroBannerProps) {
  if (loading) {
    return (
      <section aria-label="Featured trending movie" className="cv-hero">
        <div className="container py-12">
          <div className="max-w-2xl space-y-4">
            <div className="cv-skeleton h-12 w-72" />
            <div className="cv-skeleton h-5 w-full max-w-lg" />
            <div className="cv-skeleton h-11 w-48" />
          </div>
        </div>
      </section>
    );
  }

  if (!hero) {
    return null;
  }

  const hasTrailer = Boolean(hero.trailer_key);
  const ratingText = hero.vote_average > 0 ? hero.vote_average.toFixed(1) : "NR";

  return (
    <section aria-label={`Featured: ${hero.title}`} className="cv-hero">
      {hero.backdrop_url && (
        <img
          src={hero.backdrop_url}
          alt=""
          fetchPriority="high"
          className="absolute inset-0 h-full w-full object-cover"
        />
      )}
      <div className="cv-hero-scrim absolute inset-0" aria-hidden="true" />

      <div className="container relative py-12 sm:py-16" style={{ zIndex: "var(--z-raised)" }}>
        <div className="max-w-2xl space-y-4">
          <h1>{hero.title}</h1>

          <div
            className="flex flex-wrap items-center gap-3 text-sm font-medium"
            style={{ color: "var(--color-ink-2)" }}
          >
            <span
              className="rounded-full border px-3 py-0.5 text-xs font-medium"
              style={{
                borderColor: "var(--color-rule)",
                backgroundColor: "var(--color-paper-2)",
                color: "var(--color-accent)",
              }}
            >
              #1 Trending This Week
            </span>
            {hero.release_year && <span className="num">{hero.release_year}</span>}
            <span className="inline-flex items-center gap-1 num">
              <Star className="h-4 w-4" style={{ color: "var(--color-accent)" }} aria-hidden="true" />
              <span>{ratingText}</span>
            </span>
          </div>

          {hero.overview && (
            <p
              className="lead line-clamp-3"
              style={{ color: "var(--color-ink-2)", maxWidth: "56ch" }}
            >
              {hero.overview}
            </p>
          )}

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              disabled={!hasTrailer}
              onClick={() => onWatchTrailer(hero)}
              className="cv-btn cv-btn--primary"
            >
              <Play className="h-4 w-4" aria-hidden="true" />
              <span>{hasTrailer ? "Watch Trailer" : "No Trailer Available"}</span>
            </button>

            <button
              type="button"
              onClick={() => onOpenDetails(hero)}
              className="cv-btn cv-btn--secondary"
            >
              <Info className="h-4 w-4" aria-hidden="true" />
              <span>More Details</span>
            </button>
          </div>
        </div>
      </div>
    </section>
  );
}
