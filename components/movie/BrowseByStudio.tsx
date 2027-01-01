import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import MovieRowScroller from "@/components/movie/MovieRowScroller";
import { STUDIOS } from "@/lib/studios";

export default function BrowseByStudio() {
  return (
    <section
      aria-labelledby="browse-by-studio-heading"
      className="animate-rise-in"
    >
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="browse-by-studio-heading"
            className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
          >
            Browse by Studio
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Find movies from your favorite studios.
          </p>
        </div>
      </header>

      <MovieRowScroller>
        {STUDIOS.map((studio) => (
          <Link
            key={studio.slug}
            href={`/studios/${studio.slug}`}
            aria-label={`Browse ${studio.name} movies`}
            className="theme-surface group relative flex h-48 w-[clamp(15rem,28vw,20rem)] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-border p-5 text-card-foreground shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:h-52 sm:p-6"
            style={{
              backgroundColor: `color-mix(in oklch, ${studio.accentColor} 30%, var(--card))`,
              borderColor: `color-mix(in oklch, ${studio.accentColor} 50%, var(--border))`,
              backgroundImage: `linear-gradient(135deg, color-mix(in oklch, ${studio.accentColor} 24%, var(--card)), color-mix(in oklch, ${studio.accentColor} 46%, var(--card)))`,
            }}
          >
            <span
              className={`relative z-10 flex min-h-20 items-center whitespace-nowrap leading-none ${studio.markClassName}`}
            >
              {studio.mark}
            </span>
            <span className="relative z-10 flex items-center justify-between text-sm font-bold">
              {studio.name}
              <ArrowUpRight
                size={21}
                className="transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        ))}
      </MovieRowScroller>
    </section>
  );
}
