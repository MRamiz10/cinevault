import { useCallback, useEffect, useState } from "react";
import { ApiError, fetchMediaDetails, type MediaDetails, type MediaItem } from "../lib/api";

export function useMediaDetails(item: MediaItem | null) {
  const [details, setDetails] = useState<MediaDetails | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    if (!item) {
      setDetails(null);
      setError(null);
      setLoading(false);
      return;
    }

    const controller = new AbortController();
    setLoading(true);
    setError(null);
    setDetails(null);

    fetchMediaDetails(item.media_type, item.id, controller.signal)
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

    return () => controller.abort();
  }, [item, attempt]);

  const retry = useCallback(() => setAttempt((n) => n + 1), []);

  return { details, loading, error, retry };
}
