import { ChevronLeft, Home } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { CSSProperties } from "react";
import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import PopularMediaCatalog from "@/components/movie/PopularMediaCatalog";
import { getStudio } from "@/lib/studios";
import { getStudioMovies } from "@/lib/tmdb";

type Props = {
  params: Promise<{
    studio: string;
  }>;
};

export default async function StudioPage({ params }: Props) {
  const { studio: slug } = await params;
  const studio = getStudio(slug);
  if (!studio) notFound();

  const catalog = await getStudioMovies(studio.companyId);
  const initialItems = catalog.results.map((item) => ({
    ...item,
    media_type: "movie" as const,
  }));
  const featuredItems: HeroItem[] = catalog.results.slice(0, 5).map((movie) => ({
    media: movie,
    mediaType: "movie",
  }));
  const studioThemeStyle: CSSProperties & { "--studio-accent": string } = {
    "--studio-accent": studio.accentColor,
  };

  return (
    <main
      data-studio={studio.slug}
      className="studio-theme min-h-screen bg-background text-foreground"
      style={studioThemeStyle}
    >
      <HeroBanner
        items={featuredItems}
        topLeftContent={
          <nav
            aria-label="Back and home navigation"
            className="inline-flex items-center gap-1 rounded-full border border-primary/50 bg-black/70 p-1.5 text-white shadow-lg backdrop-blur-xl"
          >
            <Link
              href="/"
              aria-label="Back to home"
              title="Back to home"
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <ChevronLeft size={22} aria-hidden="true" />
            </Link>
            <Link
              href="/"
              aria-label="Go to home"
              title="Go to home"
              className="grid size-10 place-items-center rounded-full transition-colors hover:bg-primary/20 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
            >
              <Home size={20} aria-hidden="true" />
            </Link>
          </nav>
        }
      />
      <div className="mx-auto max-w-[1600px] px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <PopularMediaCatalog
          catalogType="movies"
          title={`${studio.name} Movies`}
          initialItems={initialItems}
          initialPage={catalog.page}
          totalPages={catalog.total_pages}
          pageEndpoint={`/api/studios/${studio.slug}`}
        />
      </div>
    </main>
  );
}
