import Image from "next/image";
import Link from "next/link";
import { Flame, Star } from "lucide-react";
import type { TMDBWatchProviderTitle } from "@/lib/tmdb";

type StreamingServiceTrendingProps = {
  serviceName: string;
  titles: TMDBWatchProviderTitle[];
};

export default function StreamingServiceTrending({
  serviceName,
  titles,
}: StreamingServiceTrendingProps) {
  const trending = titles.slice(0, 10);
  if (trending.length === 0) return null;

  return (
    <section
      aria-labelledby="service-trending-heading"
      className="relative isolate overflow-hidden rounded-[2rem] border border-primary/25 bg-card/80 p-4 shadow-lg shadow-primary/10 sm:p-6 lg:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 -z-10 size-80 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
            <Flame size={15} fill="currentColor" />
            Popular right now
          </p>
          <h2
            id="service-trending-heading"
            className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
          >
            Top 10 Trending on {serviceName}
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The most popular movies and shows available to stream.
          </p>
        </div>
        <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-bold tracking-wider text-primary">
          TOP {trending.length}
        </span>
      </div>

      <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 sm:gap-5">
        {trending.map((item, index) => {
          const title = item.title || item.name || "Untitled";
          const poster = item.poster_path || item.backdrop_path;
          const year =
            item.release_date?.slice(0, 4) ||
            item.first_air_date?.slice(0, 4);
          const rank = String(index + 1).padStart(2, "0");

          return (
            <Link
              key={`${item.media_type}-${item.id}`}
              href={
                item.media_type === "tv"
                  ? `/tv-shows/${item.id}`
                  : `/movies/${item.id}`
              }
              style={{ animationDelay: `${index * 65}ms` }}
              className="trending-card-enter group w-[clamp(10.5rem,24vw,14rem)] shrink-0 snap-start"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-border bg-secondary shadow-lg transition duration-300 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:shadow-xl group-hover:shadow-primary/20">
                {poster ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w500${poster}`}
                    alt={`${title} poster`}
                    fill
                    sizes="(max-width: 640px) 42vw, 224px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
                    Poster unavailable
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/25" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1.5 text-xs font-extrabold text-white shadow backdrop-blur-md">
                  <Flame size={13} className="text-primary" fill="currentColor" />
                  #{rank}
                </span>
                <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-white/90 backdrop-blur-md">
                  {item.media_type === "tv" ? "Series" : "Movie"}
                </span>
                <span
                  aria-hidden="true"
                  className="absolute bottom-1 right-3 text-6xl font-black italic leading-none tracking-tighter text-white/80 drop-shadow-lg transition duration-300 group-hover:scale-110 group-hover:text-white"
                >
                  {rank}
                </span>
              </div>
              <div className="mt-3 px-0.5">
                <h3 className="line-clamp-2 min-h-11 font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
                  {title}
                </h3>
                <div className="mt-2 flex items-center gap-3 text-xs text-muted-foreground">
                  {item.vote_average > 0 && (
                    <span className="inline-flex items-center gap-1 font-bold text-primary">
                      <Star size={13} fill="currentColor" />
                      {item.vote_average.toFixed(1)}
                    </span>
                  )}
                  {year && <span>{year}</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
