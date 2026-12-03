export type MediaType = "movie" | "tv";

export interface MediaItem {
  id: number;
  media_type: MediaType;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  release_date: string | null;
  release_year: string | null;
  vote_average: number;
  popularity: number;
  genre_ids: number[];
}

export interface HeroItem extends MediaItem {
  trailer_key: string | null;
  trailer_url: string | null;
}

export interface TrendingResponse {
  hero: HeroItem | null;
  trending_movies: MediaItem[];
  trending_tv: MediaItem[];
  top_rated: MediaItem[];
}

export interface GenreOption {
  id: number;
  name: string;
  movie_genre_id: number;
  tv_genre_id: number;
}

export interface GenresResponse {
  genres: GenreOption[];
}

export interface DiscoverResponse {
  genre_id: number;
  media_type: "all" | "movie" | "tv";
  page: number;
  total_pages: number;
  results: MediaItem[];
}

export interface SearchResponse {
  query: string;
  page: number;
  total_pages: number;
  total_results: number;
  results: MediaItem[];
}

export interface CastMember {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
  profile_url: string | null;
}

export interface MediaDetails {
  id: number;
  media_type: MediaType;
  title: string;
  overview: string;
  poster_path: string | null;
  backdrop_path: string | null;
  poster_url: string | null;
  backdrop_url: string | null;
  release_date: string | null;
  release_year: string | null;
  vote_average: number;
  vote_count: number;
  runtime: number | null;
  number_of_seasons: number | null;
  genres: { id: number; name: string }[];
  cast: CastMember[];
  trailer_key: string | null;
  trailer_url: string | null;
}

export class ApiError extends Error {
  status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

const API_BASE_URL = "http://localhost:8000/api";

async function requestJson<T>(path: string, signal?: AbortSignal): Promise<T> {
  const response = await fetch(`${API_BASE_URL}${path}`, { signal });
  if (!response.ok) {
    let detail = `Request failed with status ${response.status}`;
    try {
      const payload = (await response.json()) as { detail?: string };
      if (payload.detail) {
        detail = payload.detail;
      }
    } catch {
      // Ignore non-JSON error body
    }
    throw new ApiError(response.status, detail);
  }
  return (await response.json()) as T;
}

export function fetchTrending(signal?: AbortSignal): Promise<TrendingResponse> {
  return requestJson<TrendingResponse>("/trending", signal);
}

export function fetchGenres(signal?: AbortSignal): Promise<GenresResponse> {
  return requestJson<GenresResponse>("/genres", signal);
}

export function discoverByGenre(
  genreId: number,
  page = 1,
  signal?: AbortSignal
): Promise<DiscoverResponse> {
  return requestJson<DiscoverResponse>(
    `/discover?genre_id=${genreId}&page=${page}`,
    signal
  );
}

export function searchTitles(
  query: string,
  signal?: AbortSignal
): Promise<SearchResponse> {
  return requestJson<SearchResponse>(
    `/search?q=${encodeURIComponent(query)}`,
    signal
  );
}

export function fetchMediaDetails(
  mediaType: MediaType,
  id: number,
  signal?: AbortSignal
): Promise<MediaDetails> {
  return requestJson<MediaDetails>(`/details/${mediaType}/${id}`, signal);
}
