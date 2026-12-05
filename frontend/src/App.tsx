import { useCallback, useState } from "react";
import { DetailModal, type ModalTarget } from "./components/DetailModal";
import { Footer } from "./components/Footer";
import { GenreBar } from "./components/GenreBar";
import { Header } from "./components/Header";
import { HeroBanner } from "./components/HeroBanner";
import { MediaGrid } from "./components/MediaGrid";
import { WatchlistView } from "./components/WatchlistView";
import { useDiscovery } from "./hooks/useDiscovery";
import { useWatchlist } from "./hooks/useWatchlist";
import type { MediaItem, MediaType } from "./lib/api";

export default function App() {
  const [activeTab, setActiveTab] = useState<"browse" | "watchlist">("browse");
  const [selectedGenreId, setSelectedGenreId] = useState<number | null>(null);
  const [searchQuery, setSearchQuery] = useState("");
  const [modalTarget, setModalTarget] = useState<ModalTarget | null>(null);

  const discovery = useDiscovery(selectedGenreId, searchQuery);
  const watchlist = useWatchlist();

  const handleSearchChange = useCallback((value: string) => {
    setSearchQuery(value);
    if (value.trim()) {
      setActiveTab("browse");
    }
  }, []);

  const openDetails = useCallback((item: MediaItem, autoPlayTrailer = false) => {
    setModalTarget({ item, autoPlayTrailer });
  }, []);

  const getWatchStatus = useCallback(
    (mediaType: MediaType, id: number) => watchlist.getEntry(mediaType, id)?.status,
    [watchlist]
  );

  const trimmedSearch = searchQuery.trim();
  const activeGenre = discovery.genres.find((g) => g.id === selectedGenreId) ?? null;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        activeTab={activeTab}
        onTabChange={setActiveTab}
        searchQuery={searchQuery}
        onSearchChange={handleSearchChange}
        watchlistCount={watchlist.items.length}
      />

      {activeTab === "browse" ? (
        <main className="flex-1">
          {!trimmedSearch && (
            <HeroBanner
              hero={discovery.trending?.hero ?? null}
              loading={discovery.trendingLoading}
              onWatchTrailer={(hero) => openDetails(hero, true)}
              onOpenDetails={(hero) => openDetails(hero, false)}
            />
          )}

          <div className="container space-y-10 py-10">
            {trimmedSearch ? (
              <MediaGrid
                title={`Search results for "${trimmedSearch}"`}
                items={discovery.searchItems}
                loading={discovery.searchLoading}
                error={discovery.searchError}
                onRetry={discovery.retrySearch}
                emptyTitle="No matching movies or TV shows"
                emptyMessage="Try a different title or clear the search filter to browse trending releases."
                onReset={() => setSearchQuery("")}
                resetLabel="Clear search"
                getWatchStatus={getWatchStatus}
                onSelectItem={(item) => openDetails(item)}
              />
            ) : (
              <>
                <GenreBar
                  genres={discovery.genres}
                  selectedGenreId={selectedGenreId}
                  onSelectGenre={setSelectedGenreId}
                />

                {activeGenre ? (
                  <MediaGrid
                    title={`${activeGenre.name} Movies & TV`}
                    items={discovery.genreItems}
                    loading={discovery.genreLoading}
                    error={discovery.genreError}
                    onRetry={discovery.retryGenre}
                    emptyTitle={`No ${activeGenre.name} titles found`}
                    emptyMessage="Try another genre or return to all trending releases."
                    onReset={() => setSelectedGenreId(null)}
                    resetLabel="Show all trending"
                    getWatchStatus={getWatchStatus}
                    onSelectItem={(item) => openDetails(item)}
                  />
                ) : (
                  <div className="space-y-12">
                    <MediaGrid
                      title="Trending Movies"
                      items={discovery.trending?.trending_movies ?? []}
                      loading={discovery.trendingLoading}
                      error={discovery.trendingError}
                      onRetry={discovery.retryTrending}
                      getWatchStatus={getWatchStatus}
                      onSelectItem={(item) => openDetails(item)}
                    />
                    <MediaGrid
                      title="Trending TV Shows"
                      items={discovery.trending?.trending_tv ?? []}
                      loading={discovery.trendingLoading}
                      error={discovery.trendingError}
                      onRetry={discovery.retryTrending}
                      getWatchStatus={getWatchStatus}
                      onSelectItem={(item) => openDetails(item)}
                    />
                    <MediaGrid
                      title="Top Rated"
                      items={discovery.trending?.top_rated ?? []}
                      loading={discovery.trendingLoading}
                      error={discovery.trendingError}
                      onRetry={discovery.retryTrending}
                      getWatchStatus={getWatchStatus}
                      onSelectItem={(item) => openDetails(item)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </main>
      ) : (
        <main className="flex-1">
          <WatchlistView
            items={watchlist.items}
            toWatchCount={watchlist.toWatchCount}
            watchedCount={watchlist.watchedCount}
            onSelectItem={(item) => openDetails(item)}
            onBrowseClick={() => setActiveTab("browse")}
          />
        </main>
      )}

      <Footer />
      <DetailModal
        target={modalTarget}
        onClose={() => setModalTarget(null)}
        getWatchlistEntry={watchlist.getEntry}
        onToggleWatchlist={watchlist.toggleWatchlist}
        onToggleWatched={watchlist.toggleWatched}
      />
    </div>
  );
}
