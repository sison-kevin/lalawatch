import Link from "next/link";
import { ExternalLink } from "lucide-react";
import { notFound } from "next/navigation";
import AnimeCast from "@/components/anime/AnimeCast";
import AnimeEpisodes from "@/components/anime/AnimeEpisodes";
import AnimeRow from "@/components/anime/AnimeRow";
import { toAnimeHeroItem } from "@/components/anime/anime-utils";
import HeroBanner from "@/components/layout/HeroBanner";
import { getAnimeById, type AniListAnimeSummary } from "@/lib/anilist";

type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function AnimeDetailsPage({ params }: Props) {
  const { id } = await params;
  const animeId = Number(id);

  if (!Number.isSafeInteger(animeId) || animeId <= 0) {
    notFound();
  }

  const anime = await getAnimeById(animeId);
  if (!anime) notFound();

  const similarAnime = anime.recommendations.nodes
    .map((recommendation) => recommendation.mediaRecommendation)
    .filter(
      (recommendation): recommendation is AniListAnimeSummary =>
        recommendation?.type === "ANIME" && recommendation.id !== anime.id,
    )
    .slice(0, 12);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroBanner detailPage items={[toAnimeHeroItem(anime, "Anime")]} />

      <div className="mx-auto flex max-w-[1600px] justify-end px-5 pt-5 sm:px-8 md:px-12">
        <Link
          href={`https://anilist.co/anime/${anime.id}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-2 rounded-full border border-border px-4 py-2 text-sm font-semibold text-muted-foreground transition hover:border-primary/40 hover:text-primary"
        >
          View on AniList
          <ExternalLink size={15} />
        </Link>
      </div>

      <AnimeEpisodes
        key={anime.id}
        animeId={anime.id}
        format={anime.format}
        episodeCount={anime.episodes}
      />
      <AnimeCast characters={anime.characters.edges} />

      <div className="mx-auto max-w-[1600px] px-4 pb-16 sm:px-8">
        <AnimeRow title="Similar Anime" anime={similarAnime} />
      </div>
    </main>
  );
}
