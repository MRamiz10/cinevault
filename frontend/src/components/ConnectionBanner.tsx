import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw } from "lucide-react";
import { ApiError, fetchTrending, type TrendingResponse } from "../lib/api";

type ConnectionState =
  | { kind: "loading" }
  | { kind: "connected"; data: TrendingResponse }
  | { kind: "error"; status: number | null; message: string };

export function ConnectionBanner() {
  const [state, setState] = useState<ConnectionState>({ kind: "loading" });
  const abortRef = useRef<AbortController | null>(null);

  const checkTrending = useCallback(() => {
    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;
    setState({ kind: "loading" });

    fetchTrending(controller.signal)
      .then((data) => {
        setState({ kind: "connected", data });
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        if (err instanceof ApiError) {
          setState({ kind: "error", status: err.status, message: err.message });
          return;
        }
        setState({
          kind: "error",
          status: null,
          message: "Could not reach FastAPI backend at http://localhost:8000/api/trending.",
        });
      });
  }, []);

  useEffect(() => {
    checkTrending();
    return () => abortRef.current?.abort();
  }, [checkTrending]);

  return (
    <section
      aria-live="polite"
      className="rounded-xl border p-6"
      style={{
        backgroundColor: "var(--bg-surface)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="space-y-2">
          <h1 className="text-2xl font-bold tracking-tight" style={{ color: "var(--text-primary)" }}>
            Phase 1 Backend Connection Test
          </h1>
          <p className="text-sm" style={{ color: "var(--text-secondary)" }}>
            Verifying proxy communication with <code>GET http://localhost:8000/api/trending</code>
          </p>
        </div>

        <button
          type="button"
          onClick={checkTrending}
          className="inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-sm font-medium transition-colors duration-150"
          style={{
            backgroundColor: "var(--bg-elevated)",
            borderColor: "var(--border-strong)",
            color: "var(--text-primary)",
          }}
        >
          <RefreshCw className="h-4 w-4" />
          <span>Retry</span>
        </button>
      </div>

      <div className="mt-5">
        {state.kind === "loading" && (
          <div className="flex items-center gap-2.5 text-sm" style={{ color: "var(--text-secondary)" }}>
            <Loader2 className="h-4 w-4 animate-spin" style={{ color: "var(--accent)" }} />
            <span>Connecting to FastAPI backend...</span>
          </div>
        )}

        {state.kind === "connected" && (
          <div className="space-y-4">
            <div className="flex items-center gap-2.5 text-sm font-medium" style={{ color: "var(--success)" }}>
              <CheckCircle2 className="h-4 w-4" />
              <span>Connected cleanly to FastAPI TMDB proxy</span>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="rounded-lg border p-4" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Trending Movies</div>
                <div className="mt-1 text-2xl font-semibold">{state.data.trending_movies.length}</div>
              </div>
              <div className="rounded-lg border p-4" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Trending TV Shows</div>
                <div className="mt-1 text-2xl font-semibold">{state.data.trending_tv.length}</div>
              </div>
              <div className="rounded-lg border p-4" style={{ borderColor: "var(--border-subtle)" }}>
                <div className="text-xs" style={{ color: "var(--text-muted)" }}>Top Trending Hero</div>
                <div className="mt-1 truncate text-base font-semibold">
                  {state.data.hero?.title ?? "Unavailable"}
                </div>
              </div>
            </div>
          </div>
        )}

        {state.kind === "error" && (
          <div className="flex items-start gap-2.5 text-sm" style={{ color: "var(--warning)" }}>
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <div>
              <p className="m-0 font-medium">
                {state.status ? `Backend responded with HTTP ${state.status}` : "Connection unavailable"}
              </p>
              <p className="mt-1 m-0" style={{ color: "var(--text-secondary)" }}>
                {state.message}
              </p>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
