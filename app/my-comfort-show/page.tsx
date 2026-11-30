import { ChevronLeft, Home } from "lucide-react";
import Link from "next/link";
import SearchMovieCard from "@/components/movie/SearchMovieCard";
import { comfortShowIds } from "@/lib/comfort-shows";
import { getTVShowsByIds } from "@/lib/tmdb";

export default async function MyComfortShowPage() {
  const shows = await getTVShowsByIds(comfortShowIds);

  return (
    <main className="min-h-screen bg-background">
      <div className="mx-auto max-w-[1600px] space-y-6 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">
        <nav
          aria-label="Back and home navigation"
          className="theme-surface inline-flex items-center gap-1 rounded-full border border-border p-1.5 text-foreground shadow-lg backdrop-blur-xl"
        >
          <Link
            href="/"
            aria-label="Back to home"
            title="Back to home"
            className="grid size-10 place-items-center rounded-full transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <ChevronLeft size={22} aria-hidden="true" />
          </Link>
          <Link
            href="/"
            aria-label="Go to home"
            title="Go to home"
            className="grid size-10 place-items-center rounded-full transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          >
            <Home size={20} aria-hidden="true" />
          </Link>
        </nav>
        <h1 className="text-3xl font-bold text-foreground sm:text-4xl">
          My Comfort Show
        </h1>
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {shows.map((show) => (
            <SearchMovieCard
              key={show.id}
              movie={{ ...show, media_type: "tv" }}
            />
          ))}
        </div>
      </div>
    </main>
  );
}
