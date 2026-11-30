import MovieCard from "./MovieCard";
import { getVideos } from "@/lib/tmdb";
import MovieRowScroller from "./MovieRowScroller";
import Link from "next/link";
import { ArrowRight } from "lucide-react";

type MovieRowProps = {
  title: string;
  movies: any[];
  type?: "movie" | "tv";
  viewMoreHref?: string;
};

export default async function MovieRow({
  title,
  movies,
  type = "movie",
  viewMoreHref,
}: MovieRowProps) {

  const moviesWithVideos = await Promise.all(
    movies.map(async (movie) => {

      try {
        const videos = await getVideos(
          movie.id,
          type
        );

        const trailer =
          videos.results?.find(
            (video: any) =>
              video.site === "YouTube" &&
              video.type === "Trailer" &&
              video.key
          ) ||
          videos.results?.find(
            (video: any) =>
              video.site === "YouTube" &&
              video.type === "Teaser" &&
              video.key
          ) ||
          videos.results?.find(
            (video: any) =>
              video.site === "YouTube" &&
              video.type === "Clip" &&
              video.key
          ) ||
          videos.results?.find(
            (video: any) =>
              video.site === "YouTube" &&
              video.type === "Featurette" &&
              video.key
          );

        return {
          ...movie,
          trailerKey: trailer?.key || null,
        };

      } catch (error) {

        console.error(
          `Could not get videos for ${type} ${movie.id}`,
          error
        );

        return {
          ...movie,
          trailerKey: null,
        };
      }
    })
  );

  return (
    <section className="mb-12 animate-rise-in">

      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          <span className="h-6 w-1.5 rounded-full bg-primary" />
          {title}
        </h2>
        {viewMoreHref && (
          <Link
            href={viewMoreHref}
            className="inline-flex shrink-0 items-center gap-1 text-sm font-semibold text-primary transition hover:gap-2"
          >
            View more
            <ArrowRight size={16} aria-hidden="true" />
          </Link>
        )}
      </div>

      <MovieRowScroller>
        {moviesWithVideos.map((movie) => (
          <MovieCard
            key={movie.id}
            movie={movie}
            trailerKey={movie.trailerKey}
          />
        ))}
      </MovieRowScroller>

    </section>
  );
}