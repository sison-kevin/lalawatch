import { Suspense } from "react";
import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import BrowseByService from "@/components/movie/BrowseByService";
import BrowseByStudio from "@/components/movie/BrowseByStudio";
import ComfortShowSection, {
  ComfortShowSkeleton,
} from "@/components/movie/ComfortShowSection";
import ContinueWatching from "@/components/movie/ContinueWatching";
import MovieRow from "@/components/movie/MovieRow";

import {
  getTrending,
  getPopular,
  getTopRated,
  getGenres,
  getTrendingTV,
  getPopularTV,
  getTopRatedTV,
  getKoreanDramas,
  prioritizeTrendingKoreanDramas,
} from "@/lib/tmdb";

export default async function HomePage() {
  const [
    trending,
    trendingTV,
    popular,
    popularTV,
    topRated,
    topRatedTV,
    action,
    comedy,
    drama,
    animation,
    koreanDramas,
  ] = await Promise.all([
    getTrending(),
    getTrendingTV(),
    getPopular(),
    getPopularTV(),
    getTopRated(),
    getTopRatedTV(),
    getGenres(28),
    getGenres(35),
    getGenres(18),
    getGenres(16),
    getKoreanDramas(),
  ]);

  const koreanDramasTrendingFirst = prioritizeTrendingKoreanDramas(
    koreanDramas,
    trendingTV,
  );
  const featuredItems: HeroItem[] = (trending.results ?? [])
    .slice(0, 5)
    .map((movie) => ({
      media: movie,
      mediaType: "movie",
    }));

  return (
    <main className="min-h-screen bg-background">

      <HeroBanner items={featuredItems} />

      <div className="mx-auto max-w-[1600px] space-y-12 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">

        <ContinueWatching />

        <BrowseByService />

        <BrowseByStudio />

        <Suspense fallback={<ComfortShowSkeleton />}>
          <ComfortShowSection />
        </Suspense>

        <MovieRow
          title="Trending Today"
          movies={trending.results}
          type="movie"
        />

        <MovieRow
          title="Trending TV Shows Today"
          movies={trendingTV.results}
          type="tv"
        />

        <MovieRow
          title="Popular"
          movies={popular.results}
          type="movie"
        />

        <MovieRow
          title="Popular TV Shows"
          movies={popularTV.results}
          type="tv"
        />

        <MovieRow
          title="Top Rated"
          movies={topRated.results}
          type="movie"
        />

        <MovieRow
          title="Top Rated TV Shows"
          movies={topRatedTV.results}
          type="tv"
        />

        <MovieRow
          title="Action"
          movies={action.results}
          type="movie"
        />

        <MovieRow
          title="Comedy"
          movies={comedy.results}
          type="movie"
        />

        <MovieRow
          title="Drama"
          movies={drama.results}
          type="movie"
        />

        <MovieRow
          title="Animation"
          movies={animation.results}
          type="movie"
        />

        <MovieRow
          title="Korean Dramas"
          movies={koreanDramasTrendingFirst.results}
          type="tv"
          viewMoreHref="/korean-dramas"
        />

      </div>

    </main>
  );
}