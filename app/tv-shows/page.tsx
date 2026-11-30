import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import PopularMediaCatalog from "@/components/movie/PopularMediaCatalog";
import { getPopularTV, getTrendingTV } from "@/lib/tmdb";

export default async function TVShowsPage() {
  const [trending, popular] = await Promise.all([
    getTrendingTV(),
    getPopularTV(),
  ]);

  const featuredShow = trending.results?.[0] ?? null;

  const featuredItems: HeroItem[] = featuredShow
    ? [
        {
          media: featuredShow,
          mediaType: "tv",
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-background">
      <HeroBanner items={featuredItems} />
      <div className="mx-auto max-w-[1600px] space-y-12 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <PopularMediaCatalog
          catalogType="tv-shows"
          title="TV Shows"
          initialItems={popular.results.map((item) => ({
            ...item,
            media_type: "tv" as const,
          }))}
          initialPage={popular.page}
          totalPages={Math.min(popular.total_pages, 500)}
        />
      </div>
    </main>
  );
}
