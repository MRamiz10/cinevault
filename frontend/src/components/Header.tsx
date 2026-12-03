import { Film, Search } from "lucide-react";

interface HeaderProps {
  activeTab: "browse" | "watchlist";
  onTabChange: (tab: "browse" | "watchlist") => void;
}

export function Header({ activeTab, onTabChange }: HeaderProps) {
  return (
    <header
      className="sticky top-0 z-30 border-b backdrop-blur-md"
      style={{
        backgroundColor: "rgba(11, 12, 16, 0.88)",
        borderColor: "var(--border-subtle)",
      }}
    >
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">
        <div className="flex items-center gap-6">
          <a
            href="/"
            className="flex items-center gap-2.5 text-xl font-bold tracking-tight"
            style={{ color: "var(--text-primary)" }}
          >
            <Film className="h-6 w-6" style={{ color: "var(--accent)" }} />
            <span className="font-display">CineVault</span>
          </a>

          <nav aria-label="Primary navigation" className="flex items-center gap-1">
            {(["browse", "watchlist"] as const).map((tab) => {
              const isActive = activeTab === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => onTabChange(tab)}
                  className="rounded-lg px-3.5 py-2 text-sm font-medium transition-colors duration-150"
                  style={{
                    backgroundColor: isActive ? "var(--bg-elevated)" : "transparent",
                    color: isActive ? "var(--text-primary)" : "var(--text-secondary)",
                  }}
                >
                  {tab === "browse" ? "Browse" : "My Watchlist"}
                </button>
              );
            })}
          </nav>
        </div>

        <div className="relative w-full sm:w-72">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2"
            style={{ color: "var(--text-muted)" }}
          />
          <input
            type="search"
            disabled
            aria-label="Search movies and TV shows"
            placeholder="Search arrives in Phase 2"
            className="w-full rounded-lg border py-2 pl-9 pr-3 text-sm opacity-60"
            style={{
              backgroundColor: "var(--bg-surface)",
              borderColor: "var(--border-subtle)",
              color: "var(--text-primary)",
            }}
          />
        </div>
      </div>
    </header>
  );
}
