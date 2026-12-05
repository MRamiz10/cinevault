import { useCallback, useState } from "react";
import { DetailModal, type ModalTarget } from "./components/DetailModal";
import { Footer } from "./components/Footer";
import { GenreBar } from "./components/GenreBar";
import { Header } from "./components/Header";
import { HeroBanner } from "./components/HeroBanner";
import { MediaGrid } from "./components/MediaGrid";
import { useDiscovery } from "./hooks/useDiscovery";
import type { MediaItem } from "./lib/api";

export default function App() {
  const [activeTab, setActiveTab] = useState<"browse" | "watchlist">("browse");
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);

  const {
    trending,
    trendingLoading,
    trendingError,
    retryTrending,
    genres,
    genreItems,
    genreLoading,
    genreError,
    retryGenre,
    searchItems,
    searchLoading,
    searchError,
    retrySearch,
  } = useDiscovery(selectedGenreId, searchQuery);

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      setActiveTab("browse");
    }
  }, []);

  const openDetails = useCallback((item: MediaItem, autoPlayTrailer = false) => {
    setModalTarget({
      id: item.id,
      media_type: item.media_type,
      title: item.title,
      autoPlayTrailer,
    });
  }, []);

  const trimmedSearch = searchQuery.trim();
  const activeGenre = genres.find((g) => g.id === selectedGenreId) ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
      />

      {activeTab === "browse" ? (
        <main className="flex-1">
          {!trimmedSearch && (
            <HeroBanner
              hero={trending?.hero ?? null}
              loading={trendingLoading}
              onWatchTrailer={(hero) => openDetails(hero, true)}
              onOpenDetails={(hero) => openDetails(hero, false)}
            />
          )}

          <div className="container space-y-10 py-10">
            {trimmedSearch ? (
              <MediaGrid
                title={`Search results for "${trimmedSearch}"`}
                items={searchItems}
                loading={searchLoading}
                error={searchError}
                onRetry={retrySearch}
                emptyTitle="No matching movies or TV shows"
                emptyMessage="Try a different title or clear the search filter to browse trending releases."
                onReset={() => setSearchQuery("")}
                resetLabel="Clear search"
                onSelectItem={(item) => openDetails(item)}
              />
            ) : (
              <>
                <GenreBar
                  genres={genres}
                  selectedGenreId={selectedGenreId}
                  onSelectGenre={setSelectedGenreId}
                />

                {activeGenre ? (
                  <MediaGrid
                    title={`${activeGenre.name} Movies & TV`}
                    items={genreItems}
                    loading={genreLoading}
                    error={genreError}
                    onRetry={retryGenre}
                    emptyTitle={`No ${activeGenre.name} titles found`}
                    emptyMessage="Try another genre or return to all trending releases."
                    onReset={() => setSelectedGenreId(null)}
                    resetLabel="Show all trending"
                    onSelectItem={(item) => openDetails(item)}
                  />
                ) : (
                  <div className="space-y-12">
                    <MediaGrid
                      title="Trending Movies"
                      items={trending?.trending_movies ?? []}
                      loading={trendingLoading}
                      error={trendingError}
                      onRetry={retryTrending}
                      onSelectItem={(item) => openDetails(item)}
                    />
                    <MediaGrid
                      title="Trending TV Shows"
                      items={trending?.trending_tv ?? []}
                      loading={trendingLoading}
                      error={trendingError}
                      onRetry={retryTrending}
                      onSelectItem={(item) => openDetails(item)}
                    />
                    <MediaGrid
                      title="Top Rated"
                      items={trending?.top_rated ?? []}
                      loading={trendingLoading}
                      error={trendingError}
                      onRetry={retryTrending}
                      onSelectItem={(item) => openDetails(item)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      ) : (
        <main className="container flex-1 py-10">
          <section
            className="rounded-xl border p-6"
            style={{ backgroundColor: "var(--color-paper-2)", borderColor: "var(--color-rule)" }}
          >
            <h1>My Watchlist</h1>
            <p className="mt-2 text-sm" style={{ color: "var(--color-muted)" }}>
              Personal watchlist persistence and To Watch / Watched filtering arrive in Phase 3.
            </p>
          </section>
        </main>
      )}

      <Footer />
      <DetailModal target={modalTarget} onClose={() => setModalTarget(null)} />
    </div>
  );
}
