import Image from "next/image";
import Link from "next/link";
import MovieRowScroller from "@/components/movie/MovieRowScroller";
import type { SimilarTitle } from "@/lib/tmdb";

type SimilarTitlesCarouselProps = {
  title: string;
  mediaType: "movie" | "tv";
  titles: SimilarTitle[];
};

export default function SimilarTitlesCarousel({
  title,
  mediaType,
  titles,
}: SimilarTitlesCarouselProps) {
  if (titles.length === 0) return null;

  return (
    <section className="mx-auto mt-12 max-w-7xl px-4 pb-16 animate-rise-in sm:mt-16 sm:px-8 sm:pb-20">
      <h2 className="mb-6 flex items-center gap-3 text-2xl font-extrabold tracking-tight text-foreground sm:text-3xl">
        <span className="h-7 w-1.5 rounded-full bg-primary" />
        {title}
      </h2>

      <MovieRowScroller>
        {titles.slice(0, 12).map((relatedTitle) => {
          const name =
            mediaType === "movie"
              ? relatedTitle.title ?? relatedTitle.name
              : relatedTitle.name ?? relatedTitle.title;

          return (
            <Link
              key={relatedTitle.id}
              href={`/${mediaType === "movie" ? "movies" : "tv-shows"}/${relatedTitle.id}`}
              className="group w-[clamp(9.5rem,42vw,13rem)] shrink-0 snap-start"
            >
              <div className="theme-surface relative aspect-[2/3] overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
                {relatedTitle.poster_path ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w500${relatedTitle.poster_path}`}
                    alt={`${name ?? "Similar title"} poster`}
                    fill
                    sizes="(max-width: 640px) 42vw, 208px"
                    className="object-cover transition duration-500 group-hover:scale-[1.04]"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
                    Poster unavailable
                  </div>
                )}
                <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-md">
                  {mediaType === "movie" ? "Movie" : "TV Show"}
                </span>
              </div>
              <h3 className="mt-3 line-clamp-2 min-h-11 font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                {name ?? "Untitled"}
              </h3>
            </Link>
          );
        })}
      </MovieRowScroller>
    </section>
  );
}
