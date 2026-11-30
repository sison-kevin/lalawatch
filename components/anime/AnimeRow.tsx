import MovieRowScroller from "@/components/movie/MovieRowScroller";
import type { AniListAnimeSummary } from "@/lib/anilist";
import AnimeCard from "./AnimeCard";

type AnimeRowProps = {
  title: string;
  anime: AniListAnimeSummary[];
};

export default function AnimeRow({ title, anime }: AnimeRowProps) {
  if (anime.length === 0) return null;

  return (
    <section className="animate-rise-in">
      <h2 className="mb-5 flex items-center gap-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
        <span className="h-6 w-1.5 rounded-full bg-primary" />
        {title}
      </h2>
      <MovieRowScroller>
        {anime.map((item) => (
          <AnimeCard key={item.id} anime={item} />
        ))}
      </MovieRowScroller>
    </section>
  );
}
