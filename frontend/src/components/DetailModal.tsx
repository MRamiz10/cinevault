import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, Clock, RefreshCw, Star, X } from "lucide-react";
import { ApiError, fetchMediaDetails, type MediaDetails, type MediaType } from "../lib/api";
import { CastGrid } from "./CastGrid";
import { TrailerPlayer } from "./TrailerPlayer";

export interface ModalTarget {
  id: number;
  media_type: MediaType;
  title: string;
  autoPlayTrailer?: boolean;
}

interface DetailModalProps {
  target: ModalTarget | null;
  onClose: () => void;
}

export function DetailModal({ target, onClose }: DetailModalProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null);
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  const loadDetails = useCallback((current: ModalTarget, signal: AbortSignal) => {
    setLoading(true);
    setError(null);
    setDetails(null);

    fetchMediaDetails(current.media_type, current.id, signal)
      .then((data) => {
        setDetails(data);
        setLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setError(err instanceof ApiError ? err.message : "Could not load details from backend.");
        setLoading(false);
      });
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) {
      return;
    }

    if (target) {
      if (!dialog.open) {
        dialog.showModal();
      }
      document.body.style.overflow = "hidden";
      const controller = new AbortController();
      loadDetails(target, controller.signal);
      return () => {
        controller.abort();
        document.body.style.overflow = "";
      };
    }

    if (dialog.open) {
      dialog.close();
    }
    document.body.style.overflow = "";
    setDetails(null);
    setError(null);
  }, [target, attempt, loadDetails]);

  const handleBackdropClick = (event: React.MouseEvent<HTMLDialogElement>) => {
    if (event.target === dialogRef.current) {
      onClose();
    }
  };

  const ratingText = details && details.vote_average > 0 ? details.vote_average.toFixed(1) : "NR";

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby="modal-title"
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      onClick={handleBackdropClick}
      className="cv-dialog"
    >
      {target && (
        <div className="space-y-6 p-6 sm:p-8">
          <div className="flex items-start justify-between gap-4">
            <div className="space-y-2">
              <h2 id="modal-title" style={{ color: "var(--color-ink)" }}>
                {details?.title ?? target.title}
              </h2>
              {details && (
                <div className="flex flex-wrap items-center gap-3 text-sm" style={{ color: "var(--color-muted)" }}>
                  <span>{details.media_type === "tv" ? "TV Series" : "Movie"}</span>
                  {details.release_date && <span className="num">{details.release_date}</span>}
                  {details.runtime && (
                    <span className="inline-flex items-center gap-1 num">
                      <Clock className="h-3.5 w-3.5" aria-hidden="true" />
                      <span>{details.runtime} min</span>
                    </span>
                  )}
                  {details.number_of_seasons && (
                    <span className="num">
                      {details.number_of_seasons} {details.number_of_seasons === 1 ? "season" : "seasons"}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 num" style={{ color: "var(--color-ink)" }}>
                    <Star className="h-4 w-4" style={{ color: "var(--color-accent)" }} aria-hidden="true" />
                    <span>{ratingText}</span>
                  </span>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={onClose}
              aria-label="Close detail modal"
              className="cv-btn cv-btn--secondary min-h-[44px] px-3"
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          </div>

          {loading && (
            <div className="space-y-4">
              <div className="cv-skeleton aspect-video w-full" />
              <div className="cv-skeleton h-20 w-full" />
            </div>
          )}

          {!loading && error && (
            <div
              className="flex flex-wrap items-center justify-between gap-4 rounded-xl border p-5"
              style={{ borderColor: "var(--color-rule)", backgroundColor: "var(--color-paper)" }}
            >
              <div className="flex items-center gap-3">
                <AlertCircle className="h-5 w-5 shrink-0" style={{ color: "var(--color-error)" }} aria-hidden="true" />
                <p className="text-sm" style={{ color: "var(--color-ink-2)" }}>{error}</p>
              </div>
              <button type="button" onClick={() => setAttempt((n) => n + 1)} className="cv-btn cv-btn--secondary">
                <RefreshCw className="h-4 w-4" aria-hidden="true" />
                <span>Retry</span>
              </button>
            </div>
          )}

          {!loading && details && (
            <div className="space-y-6">
              <TrailerPlayer
                title={details.title}
                trailerKey={details.trailer_key}
                trailerUrl={details.trailer_url}
                autoPlay={target.autoPlayTrailer}
              />

              {details.genres.length > 0 && (
                <div className="flex flex-wrap gap-2">
                  {details.genres.map((genre) => (
                    <span
                      key={genre.id}
                      className="rounded-full border px-3 py-1 text-xs"
                      style={{ borderColor: "var(--color-rule)", color: "var(--color-ink-2)" }}
                    >
                      {genre.name}
                    </span>
                  ))}
                </div>
              )}

              <p style={{ color: "var(--color-ink-2)" }}>
                {details.overview || "No synopsis is available for this title."}
              </p>

              <CastGrid cast={details.cast} />
            </div>
          )}
        </div>
      )}
    </dialog>
  );
}
