import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import KoreanDramaCatalog from "@/components/movie/KoreanDramaCatalog";
import { getKoreanDramas } from "@/lib/tmdb";

export default async function KoreanDramasPage() {
  const catalog = await getKoreanDramas();
  const featuredItems: HeroItem[] = catalog.results.slice(0, 5).map((show) => ({
    media: show,
    mediaType: "tv",
  }));

  return (
    <main className="min-h-screen bg-background text-foreground">
      <HeroBanner items={featuredItems} />

      <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 sm:px-8 lg:px-10 lg:py-12">
        <header>
          <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
            Latest releases first
          </p>
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
            Korean Dramas
          </h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Korean live-action dramas, newest first. More titles load as you
            scroll.
          </p>
        </header>

        <KoreanDramaCatalog
          initialItems={catalog.results}
          initialPage={catalog.page}
          totalPages={catalog.total_pages}
        />
      </div>
    </main>
  );
}
