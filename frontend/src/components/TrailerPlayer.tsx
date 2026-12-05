import { ExternalLink, VideoOff } from "lucide-react";

interface TrailerPlayerProps {
  title: string;
  trailerKey: string | null;
  trailerUrl: string | null;
  autoPlay?: boolean;
}

export function TrailerPlayer({
  title,
  trailerKey,
  trailerUrl,
  autoPlay = false,
}: TrailerPlayerProps) {
  if (!trailerKey || !trailerUrl) {
    return (
      <div
        className="flex flex-col items-center justify-center gap-3 rounded-xl border px-6 py-10 text-center"
        style={{
          backgroundColor: "var(--color-paper)",
          borderColor: "var(--color-rule)",
        }}
      >
        <button type="button" disabled className="cv-btn cv-btn--secondary">
          <VideoOff className="h-4 w-4" aria-hidden="true" />
          <span>No Trailer Available</span>
        </button>
        <p className="text-sm" style={{ color: "var(--color-muted)" }}>
          No official YouTube trailer is available for this title.
        </p>
      </div>
    );
  }

  const embedSrc = `${trailerUrl}?rel=0${autoPlay ? "&autoplay=1" : ""}`;

  return (
    <div className="space-y-2.5">
      <div
        className="relative aspect-video w-full overflow-hidden rounded-xl border"
        style={{
          backgroundColor: "var(--color-paper)",
          borderColor: "var(--color-rule)",
        }}
      >
        <iframe
          src={embedSrc}
          title={`${title} official trailer`}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
          className="h-full w-full border-0"
        />
      </div>
      <div className="flex justify-end">
        <a
          href={`https://www.youtube.com/watch?v=${trailerKey}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-xs"
          style={{ color: "var(--color-muted)" }}
        >
          <span>Open on YouTube</span>
          <ExternalLink className="h-3.5 w-3.5" aria-hidden="true" />
        </a>
      </div>
    </div>
  );
}
