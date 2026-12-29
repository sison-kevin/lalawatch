import { getTVShowsByIds } from "@/lib/tmdb";
import { comfortShowIds } from "@/lib/comfort-shows";
import ComfortShowCarousel from "./ComfortShowCarousel";

export default async function ComfortShowSection() {
  const shows = await getTVShowsByIds(comfortShowIds);

  return <ComfortShowCarousel shows={shows} />;
}

export function ComfortShowSkeleton() {
  return (
    <section
      aria-label="Loading My Comfort Show"
      className="comfort-section comfort-loading mb-12"
    >
      <div className="comfort-heading">
        <div className="comfort-loading-title" />
        <div className="comfort-loading-link" />
      </div>
      <div className="comfort-loading-cards" aria-hidden="true">
        <div className="comfort-loading-card comfort-loading-side" />
        <div className="comfort-loading-card comfort-loading-featured" />
        <div className="comfort-loading-card comfort-loading-side" />
        <div className="comfort-loading-card comfort-loading-side comfort-loading-last" />
      </div>
      <div className="comfort-loading-banner" />
    </section>
  );
}
