import { ChevronLeft, Home } from "lucide-react";
import Link from "next/link";
import { notFound } from "next/navigation";
import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import StreamingServiceCatalog from "@/components/movie/StreamingServiceCatalog";
import StreamingServiceTrending from "@/components/movie/StreamingServiceTrending";
import { getStreamingService, STREAMING_REGION } from "@/lib/streaming-services";
import { getTitlesByProvider } from "@/lib/tmdb";

type Props = {
  params: Promise<{
    service: string;
  }>;
};

export default async function StreamingServicePage({ params }: Props) {
  const { service: slug } = await params;
  const service = getStreamingService(slug);
  if (!service) notFound();

  const catalog = await getTitlesByProvider(service.providerId, 1);
  const featuredItems: HeroItem[] = catalog.results
    .slice(0, 5)
    .map((item) => ({
      media: item,
      mediaType: item.media_type,
    }));

  return (
    <main
      data-service={service.slug}
      className="service-theme min-h-screen bg-background text-foreground"
    >
      <HeroBanner
        items={featuredItems}
        topLeftContent={
          <nav
            aria-label="Back and home navigation"
            className="inline-flex items-center gap-1 rounded-full border border-primary/35 bg-black/55 p-1.5 text-white shadow-lg backdrop-blur-xl"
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
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <header className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="mb-2 text-xs font-bold uppercase tracking-[0.2em] text-primary">
              Browse by service
            </p>
            <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
              {service.name}
            </h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Movies and shows available to stream in {STREAMING_REGION}.
            </p>
          </div>
        </header>

        <StreamingServiceTrending
          serviceName={service.name}
          titles={catalog.results}
        />

        <h2 className="text-xl font-bold text-foreground sm:text-2xl">
          Explore the full {service.name} catalog
        </h2>
        <StreamingServiceCatalog
          service={service.slug}
          initialItems={catalog.results}
          initialPage={catalog.page}
          totalPages={catalog.totalPages}
        />
      </div>
    </main>
  );
}
