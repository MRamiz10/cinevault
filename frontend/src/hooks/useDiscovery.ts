import { useEffect, useState } from "react";
import {
  ApiError,
  discoverByGenre,
  fetchGenres,
  fetchTrending,
  searchTitles,
  type GenreOption,
  type MediaItem,
  type TrendingResponse,
} from "../lib/api";

const FALLBACK_GENRES: GenreOption[] = [
  { id: 28, name: "Action", movie_genre_id: 28, tv_genre_id: 10759 },
  { id: 35, name: "Comedy", movie_genre_id: 35, tv_genre_id: 35 },
  { id: 18, name: "Drama", movie_genre_id: 18, tv_genre_id: 18 },
  { id: 878, name: "Sci-Fi", movie_genre_id: 878, tv_genre_id: 10765 },
  { id: 53, name: "Thriller", movie_genre_id: 53, tv_genre_id: 9648 },
  { id: 16, name: "Animation", movie_genre_id: 16, tv_genre_id: 16 },
];

function getErrorMessage(err: unknown, fallback: string): string {
  return err instanceof ApiError ? err.message : fallback;
}

export function useDiscovery(selectedGenreId: number | null, searchQuery: string) {
  const [trending, setTrending] = useState<TrendingResponse | null>(null);
  const [trendingLoading, setTrendingLoading] = useState(true);
  const [trendingError, setTrendingError] = useState<string | null>(null);
  const [trendingTick, setTrendingTick] = useState(0);

  const [genres, setGenres] = useState<GenreOption[]>(FALLBACK_GENRES);
  const [genreItems, setGenreItems] = useState<MediaItem[]>([]);
  const [genreLoading, setGenreLoading] = useState(false);
  const [genreError, setGenreError] = useState<string | null>(null);
  const [genreTick, setGenreTick] = useState(0);

  const [searchItems, setSearchItems] = useState<MediaItem[]>([]);
  const [searchLoading, setSearchLoading] = useState(false);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [searchTick, setSearchTick] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    setTrendingLoading(true);
    setTrendingError(null);

    Promise.all([
      fetchTrending(controller.signal),
      fetchGenres(controller.signal).catch(() => null),
    ])
      .then(([trendingData, genresData]) => {
        setTrending(trendingData);
        if (genresData?.genres?.length) {
          setGenres(genresData.genres);
        }
        setTrendingLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setTrendingError(getErrorMessage(err, "Unable to reach backend at http://localhost:8000."));
        setTrendingLoading(false);
      });

    return () => controller.abort();
  }, [trendingTick]);

  useEffect(() => {
    if (selectedGenreId === null) {
      setGenreItems([]);
      setGenreError(null);
      setGenreLoading(false);
      return;
    }

    const controller = new AbortController();
    setGenreLoading(true);
    setGenreError(null);

    discoverByGenre(selectedGenreId, 1, controller.signal)
      .then((res) => {
        setGenreItems(res.results);
        setGenreLoading(false);
      })
      .catch((err: unknown) => {
        if (err instanceof DOMException && err.name === "AbortError") {
          return;
        }
        setGenreError(getErrorMessage(err, "Unable to load titles for this genre."));
        setGenreLoading(false);
      });

    return () => controller.abort();
  }, [selectedGenreId, genreTick]);

  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (!trimmed) {
      setSearchItems([]);
      setSearchError(null);
      setSearchLoading(false);
      return;
    }

    const controller = new AbortController();
    setSearchLoading(true);
    setSearchError(null);

    const timer = window.setTimeout(() => {
      searchTitles(trimmed, controller.signal)
        .then((res) => {
          setSearchItems(res.results);
          setSearchLoading(false);
        })
        .catch((err: unknown) => {
          if (err instanceof DOMException && err.name === "AbortError") {
            return;
          }
          setSearchError(getErrorMessage(err, "Search failed."));
          setSearchLoading(false);
        });
    }, 300);

    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, searchTick]);

  return {
    trending,
    trendingLoading,
    trendingError,
    retryTrending: () => setTrendingTick((n) => n + 1),
    genres,
    genreItems,
    genreLoading,
    genreError,
    retryGenre: () => setGenreTick((n) => n + 1),
    searchItems,
    searchLoading,
    searchError,
    retrySearch: () => setSearchTick((n) => n + 1),
  };
}
