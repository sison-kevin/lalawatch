import PopularAnimeCatalog from "@/components/anime/PopularAnimeCatalog";
import TrendingAnime from "@/components/anime/TrendingAnime";
import { toAnimeHeroItem } from "@/components/anime/anime-utils";
import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import { getPopularAnimePage, getTrendingAnime } from "@/lib/anilist";

export default async function AnimePage() {
  const [anime, trendingAnime] = await Promise.all([
    getPopularAnimePage(1, 50),
    getTrendingAnime(),
  ]);
  const featuredItems: HeroItem[] = anime.results
    .slice(0, 5)
    .map((item) => toAnimeHeroItem(item, "Anime"));

  return (
    <main className="min-h-screen bg-background">
      <HeroBanner items={featuredItems} />
      <div className="mx-auto max-w-[1600px] space-y-12 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <TrendingAnime anime={trendingAnime} />
        <PopularAnimeCatalog
          initialItems={anime.results}
          initialPage={anime.page}
          totalPages={anime.totalPages}
        />
      </div>
    </main>
  );
}
