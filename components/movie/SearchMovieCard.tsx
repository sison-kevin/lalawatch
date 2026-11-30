import Image from "next/image";
import { Star } from "lucide-react";
import Link from "next/link";

export type SearchResult = {
  id: number;
  media_type: "movie" | "tv";
  title?: string;
  name?: string;
  release_date?: string | null;
  first_air_date?: string | null;
  vote_average?: number;
  popularity?: number;
  poster_path?: string | null;
  backdrop_path?: string | null;
};

type Props = {
  movie: SearchResult;
};

export default function SearchMovieCard({
  movie,
}: Props) {
  const title = movie.title || movie.name || "Untitled";
  const imagePath = movie.poster_path || movie.backdrop_path;

  const year =
    movie.release_date?.split("-")[0] ||
    movie.first_air_date?.split("-")[0] ||
    "N/A";

  const rating =
    typeof movie.vote_average === "number"
      ? movie.vote_average.toFixed(1)
      : "N/A";

  return (
    <Link
      href={
        movie.media_type === "tv"
          ? `/tv-shows/${movie.id}`
          : `/movies/${movie.id}`
      }
      className="group"
    >
      {/* Poster */}
      <div className="theme-surface relative overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">

        <div className="relative aspect-[2/3]">

          {imagePath ? (
            <Image
              src={`https://image.tmdb.org/t/p/w500${imagePath}`}
              alt={title}
              fill
              sizes="(min-width: 1024px) 20vw, (min-width: 768px) 33vw, 50vw"
              className="object-cover transition duration-300 group-hover:scale-105"
            />
          ) : (
            <div className="flex h-full items-center justify-center bg-secondary text-sm text-muted-foreground">
              Poster unavailable
            </div>
          )}

        </div>
      </div>

      {/* Movie Info */}

      <div className="mt-3">

        <h3 className="line-clamp-2 text-base font-bold text-foreground transition-colors group-hover:text-primary sm:text-lg">
          {title}
        </h3>

        <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground sm:text-sm">

          <span className="flex items-center gap-1 font-bold text-primary">
            <Star
              size={14}
              fill="currentColor"
            />
            {rating}
          </span>

          <span>•</span>

          <span>{year}</span>

          <span>•</span>

          <span>
            {movie.media_type === "tv"
              ? "TV Show"
              : "Movie"}
          </span>

        </div>

      </div>

    </Link>
  );
}