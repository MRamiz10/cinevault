import type { GenreOption } from "../lib/api";

interface GenreBarProps {
  genres: GenreOption[];
  selectedGenreId: number | null;
  onSelectGenre: (genreId: number | null) => void;
}

export function GenreBar({
  genres,
  selectedGenreId,
  onSelectGenre,
}: GenreBarProps) {
  return (
    <div
      role="region"
      aria-label="Filter by genre"
      className="flex flex-wrap items-center gap-2.5"
    >
      <button
        type="button"
        data-active={selectedGenreId === null}
        onClick={() => onSelectGenre(null)}
        className="cv-chip"
      >
        All Trending
      </button>

      {genres.map((genre) => (
        <button
          key={genre.id}
          type="button"
          data-active={selectedGenreId === genre.id}
          onClick={() => onSelectGenre(genre.id)}
          className="cv-chip"
        >
          {genre.name}
        </button>
      ))}
    </div>
  );
}
