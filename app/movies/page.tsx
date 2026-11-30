import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import PopularMediaCatalog from "@/components/movie/PopularMediaCatalog";
import { getPopular, getTrending } from "@/lib/tmdb";

export default async function MoviesPage() {
  const [trending, popular] = await Promise.all([getTrending(), getPopular()]);

  const featuredMovie = trending.results?.[0] ?? null;

  const featuredItems: HeroItem[] = featuredMovie
    ? [
        {
          media: featuredMovie,
          mediaType: "movie",
        },
      ]
    : [];

  return (
    <main className="min-h-screen bg-background">
      <HeroBanner items={featuredItems} />
      <div className="mx-auto max-w-[1600px] space-y-12 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <PopularMediaCatalog
          catalogType="movies"
          title="Movies"
          initialItems={popular.results.map((item) => ({
            ...item,
            media_type: "movie" as const,
          }))}
          initialPage={popular.page}
          totalPages={Math.min(popular.total_pages, 500)}
        />
      </div>
    </main>
  );
}
