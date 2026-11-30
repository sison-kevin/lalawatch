import Image from "next/image";
import Link from "next/link";
import { Star } from "lucide-react";
import type { AniListAnimeSummary } from "@/lib/anilist";
import { getAnimeImage, getAnimeTitle } from "./anime-utils";

type AnimeCardProps = {
  anime: AniListAnimeSummary;
  layout?: "carousel" | "grid";
};

export default function AnimeCard({
  anime,
  layout = "carousel",
}: AnimeCardProps) {
  const title = getAnimeTitle(anime);
  const image = getAnimeImage(anime);
  const isMovie = anime.format === "MOVIE";

  return (
    <Link
      href={`/anime/${anime.id}`}
      className={
        layout === "grid"
          ? "group min-w-0"
          : "group w-[clamp(9.5rem,42vw,13rem)] shrink-0 snap-start"
      }
    >
      <div className="theme-surface relative aspect-[2/3] overflow-hidden rounded-2xl border border-border bg-secondary shadow-sm transition duration-300 group-hover:-translate-y-1 group-hover:shadow-lg">
        {image ? (
          <Image
            src={image}
            alt={`${title} cover`}
            fill
            sizes="(max-width: 640px) 42vw, 208px"
            className="object-cover transition duration-500 group-hover:scale-[1.04]"
          />
        ) : (
          <div className="flex h-full items-center justify-center p-4 text-center text-sm text-muted-foreground">
            Cover unavailable
          </div>
        )}
        <span className="absolute left-3 top-3 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[0.7rem] font-semibold text-white backdrop-blur-md">
          {isMovie ? "Movie" : "Series"}
        </span>
      </div>
      <div className="mt-3">
        <h3 className="line-clamp-2 min-h-11 font-bold leading-snug text-foreground transition-colors group-hover:text-primary">
          {title}
        </h3>
        <div className="mt-2 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-muted-foreground">
          {typeof anime.averageScore === "number" && anime.averageScore > 0 && (
            <span className="inline-flex items-center gap-1 font-bold text-primary">
              <Star size={13} fill="currentColor" />
              {(anime.averageScore / 10).toFixed(1)}
            </span>
          )}
          {anime.seasonYear && <span>{anime.seasonYear}</span>}
          {anime.episodes && !isMovie && (
            <span>{anime.episodes} eps</span>
          )}
        </div>
      </div>
    </Link>
  );
}
