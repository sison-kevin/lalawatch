import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import MovieRowScroller from "@/components/movie/MovieRowScroller";
import { STREAMING_SERVICES } from "@/lib/streaming-services";

export default function BrowseByService() {
  return (
    <section aria-labelledby="browse-by-service-heading" className="animate-rise-in">
      <header className="mb-5 flex flex-wrap items-end justify-between gap-3">
        <div>
          <h2
            id="browse-by-service-heading"
            className="text-xl font-extrabold tracking-tight text-foreground sm:text-2xl"
          >
            Browse by Service
          </h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Find something to watch on your favorite platform.
          </p>
        </div>
      </header>

      <MovieRowScroller>
        {STREAMING_SERVICES.map((service) => (
          <Link
            key={service.slug}
            href={`/services/${service.slug}`}
            aria-label={`Browse ${service.name} movies and shows`}
            className={`group relative flex h-48 w-[clamp(15rem,28vw,20rem)] shrink-0 snap-start flex-col justify-between overflow-hidden rounded-3xl border border-white/10 p-5 shadow-lg transition duration-300 hover:-translate-y-1 hover:shadow-2xl focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:h-52 sm:p-6 ${service.cardClassName}`}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute -right-8 -top-10 size-36 rounded-full bg-white/10 blur-2xl transition duration-500 group-hover:scale-150"
            />
            <span
              className={`relative z-10 flex min-h-20 items-center text-4xl sm:text-5xl ${service.brandClassName}`}
            >
              {service.brand}
            </span>
            <span className="relative z-10 flex items-center justify-between text-base font-bold">
              {service.name}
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
