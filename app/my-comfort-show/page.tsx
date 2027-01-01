import { ChevronLeft, Heart, Home, Sparkles } from "lucide-react";
import Link from "next/link";
import SearchMovieCard from "@/components/movie/SearchMovieCard";
import { comfortShowIds } from "@/lib/comfort-shows";
import { getTVShowsByIds } from "@/lib/tmdb";

export default async function MyComfortShowPage() {
  const shows = await getTVShowsByIds(comfortShowIds);

  return (
    <main className="min-h-screen bg-background text-foreground">
      <div className="mx-auto max-w-[1600px] space-y-8 px-4 py-8 sm:px-8 lg:px-10 lg:py-12">
        <section
          aria-labelledby="comfort-page-title"
          className="comfort-section comfort-page-hero"
        >
          <span
            className="comfort-decoration comfort-decoration-star"
            aria-hidden="true"
          >
            ✦
          </span>
          <span
            className="comfort-decoration comfort-decoration-heart"
            aria-hidden="true"
          >
            ♥
          </span>

          <div className="flex flex-wrap items-center justify-between gap-3">
            <nav
              aria-label="Back and home navigation"
              className="inline-flex items-center gap-1 rounded-full border border-[var(--comfort-view-border)] bg-[var(--comfort-view-bg)] p-1.5 text-[var(--comfort-view-text)] shadow-sm backdrop-blur-xl"
            >
              <Link
                href="/"
                aria-label="Back to home"
                title="Back to home"
                className="grid size-10 place-items-center rounded-full transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <ChevronLeft size={22} aria-hidden="true" />
              </Link>
              <Link
                href="/"
                aria-label="Go to home"
                title="Go to home"
                className="grid size-10 place-items-center rounded-full transition-colors hover:bg-primary/10 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary"
              >
                <Home size={20} aria-hidden="true" />
              </Link>
            </nav>

            <span className="inline-flex items-center gap-2 rounded-full border border-[var(--comfort-view-border)] bg-[var(--comfort-view-bg)] px-3 py-2 text-xs font-bold tracking-wide text-[var(--comfort-view-text)] shadow-sm">
              <Sparkles size={14} aria-hidden="true" />
              A little joy, on demand
            </span>
          </div>

          <div className="comfort-page-heading">
            <div className="min-w-0">
              <p className="comfort-page-eyebrow">
                <Heart size={14} fill="currentColor" aria-hidden="true" />
                Your personal cozy corner
              </p>
              <div className="comfort-title-wrap">
                <span className="comfort-title-sticker" aria-hidden="true">
                  ✿
                </span>
                <h1 id="comfort-page-title" className="comfort-title comfort-page-title">
                  My Comfort Shows
                </h1>
              </div>
              <p className="comfort-subtitle comfort-page-description">
                Familiar favorites for slow days, long nights, and everything
                in between.
              </p>
            </div>

            <div
              className="comfort-page-count"
              aria-label={`${shows.length} comfort ${shows.length === 1 ? "show" : "shows"}`}
            >
              <span className="comfort-page-count-icon">
                <Heart size={19} fill="currentColor" aria-hidden="true" />
              </span>
              <div>
                <strong>{String(shows.length).padStart(2, "0")}</strong>
                <span>{shows.length === 1 ? "comfort pick" : "comfort picks"}</span>
              </div>
            </div>
          </div>
        </section>

        <section
          aria-labelledby="comfort-collection-title"
          className="theme-surface rounded-[2rem] border border-border p-4 shadow-sm sm:p-6 lg:p-8"
        >
          <header className="mb-6 flex flex-wrap items-end justify-between gap-3">
            <div>
              <p className="text-xs font-bold uppercase tracking-[0.18em] text-primary">
                Your cozy lineup
              </p>
              <h2
                id="comfort-collection-title"
                className="mt-1 text-xl font-bold text-foreground sm:text-2xl"
              >
                All comfort shows
              </h2>
            </div>
            <p className="text-sm text-muted-foreground">
              {shows.length} {shows.length === 1 ? "show" : "shows"} to revisit
            </p>
          </header>

          {shows.length > 0 ? (
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
              {shows.map((show) => (
                <SearchMovieCard
                  key={show.id}
                  movie={{ ...show, media_type: "tv" }}
                />
              ))}
            </div>
          ) : (
            <div className="comfort-section comfort-empty" role="status">
              <span aria-hidden="true">☁️</span>
              <p>Your cozy corner is taking a little nap.</p>
              <span>Check back soon for comfort-show favorites!</span>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
