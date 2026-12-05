import { Film, Search, X } from "lucide-react";

interface HeaderProps {
  activeTab: "browse" | "watchlist";
  onTabChange: (tab: "browse" | "watchlist") => void;
  searchQuery: string;
  onSearchChange: (value: string) => void;
  watchlistCount: number;
}

export function Header({
  activeTab,
  onTabChange,
  searchQuery,
  onSearchChange,
  watchlistCount,
}: HeaderProps) {
  return (
    <header className="cv-header">
      <div className="container flex flex-wrap items-center justify-between gap-4 py-3.5">
        <div className="flex items-center gap-6">
          <button
            type="button"
            onClick={() => {
              onSearchChange("");
              onTabChange("browse");
            }}
            className="flex items-center gap-2.5 border-0 bg-transparent p-0 text-left cursor-pointer"
            style={{ color: "var(--color-ink)" }}
          >
            <Film
              className="h-6 w-6 shrink-0"
              style={{ color: "var(--color-accent)" }}
              aria-hidden="true"
            />
            <span className="font-display text-xl tracking-tight">CineVault</span>
          </button>

          <nav aria-label="Primary navigation" className="flex items-center gap-1.5">
            {(["browse", "watchlist"] as const).map((tab) => (
              <button
                key={tab}
                type="button"
                data-active={activeTab === tab}
                onClick={() => onTabChange(tab)}
                className="cv-nav-tab"
              >
                {tab === "browse" ? (
                  "Browse"
                ) : (
                  <span className="inline-flex items-center gap-1.5">
                    <span>My Watchlist</span>
                    {watchlistCount > 0 && (
                      <span className="num text-xs opacity-80">({watchlistCount})</span>
                    )}
                  </span>
                )}
              </button>
            ))}
          </nav>
        </div>

        <div className="relative w-full sm:w-80">
          <Search
            className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: "var(--color-muted)" }}
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            aria-label="Search movies and TV shows"
            placeholder="Search movies and TV shows..."
            className="cv-search-input"
          />
          {searchQuery.length > 0 && (
            <button
              type="button"
              onClick={() => onSearchChange("")}
              aria-label="Clear search"
              className="absolute right-1.5 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-full border-0 bg-transparent cursor-pointer"
              style={{ color: "var(--color-muted)" }}
            >
              <X className="h-4 w-4" aria-hidden="true" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
