import Image from "next/image";
import Link from "next/link";
import { Flame, Star } from "lucide-react";
import type { AniListAnimeSummary } from "@/lib/anilist";
import { getAnimeImage, getAnimeTitle } from "./anime-utils";

type TrendingAnimeProps = {
  anime: AniListAnimeSummary[];
};

export default function TrendingAnime({ anime }: TrendingAnimeProps) {
  if (anime.length === 0) return null;

  return (
    <section
      aria-labelledby="trending-anime-heading"
      className="relative isolate overflow-hidden rounded-[2rem] border border-border bg-card p-4 shadow-[0_24px_70px_-48px_rgba(124,58,237,0.65)] sm:p-6 lg:p-8"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-20 -top-32 -z-10 size-80 rounded-full bg-primary/15 blur-3xl"
      />
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4 sm:mb-8">
        <div>
          <p className="mb-2 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
            <Flame size={15} fill="currentColor" />
            On everyone&apos;s watchlist
          </p>
          <h2
            id="trending-anime-heading"
            className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
          >
            Top Trending Anime
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            The titles taking over AniList right now.
          </p>
        </div>
        <span className="rounded-full border border-primary/25 bg-primary/10 px-3 py-1.5 text-xs font-bold tracking-wider text-primary">
          TOP {Math.min(anime.length, 10)}
        </span>
      </div>

      <div className="-mx-1 flex snap-x snap-mandatory gap-4 overflow-x-auto px-1 pb-3 sm:gap-5">
        {anime.slice(0, 10).map((item, index) => {
          const title = getAnimeTitle(item);
          const image = getAnimeImage(item);
          const rank = String(index + 1).padStart(2, "0");

          return (
            <Link
              key={item.id}
              href={`/anime/${item.id}`}
              style={{ animationDelay: `${index * 65}ms` }}
              className="trending-card-enter group w-[clamp(10.5rem,24vw,14rem)] shrink-0 snap-start"
            >
              <div className="relative aspect-[2/3] overflow-hidden rounded-2xl border border-border bg-secondary shadow-lg transition duration-300 group-hover:-translate-y-1 group-hover:border-primary/50 group-hover:shadow-[0_18px_42px_-20px_rgba(124,58,237,0.8)]">
                {image ? (
                  <Image
                    src={image}
                    alt={`${title} cover`}
                    fill
                    sizes="(max-width: 640px) 42vw, 224px"
                    className="object-cover transition duration-500 group-hover:scale-105"
                  />
                ) : (
                  <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
                    Cover unavailable
                  </div>
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/10 to-black/25" />
                <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/55 px-2.5 py-1.5 text-xs font-extrabold text-white shadow backdrop-blur-md">
                  <Flame size={13} className="text-orange-400" fill="currentColor" />
                  #{rank}
                </span>
                <span className="absolute bottom-3 left-3 rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[0.65rem] font-semibold uppercase tracking-wide text-white/90 backdrop-blur-md">
                  {item.format === "MOVIE" ? "Movie" : "Series"}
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
                  {typeof item.averageScore === "number" &&
                    item.averageScore > 0 && (
                      <span className="inline-flex items-center gap-1 font-bold text-primary">
                        <Star size={13} fill="currentColor" />
                        {(item.averageScore / 10).toFixed(1)}
                      </span>
                    )}
                  {item.seasonYear && <span>{item.seasonYear}</span>}
                </div>
              </div>
            </Link>
          );
        })}
      </div>
    </section>
  );
}
