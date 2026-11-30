import { toAnimeHeroItem } from "@/components/anime/anime-utils";
import HeroBanner, { type HeroItem } from "@/components/layout/HeroBanner";
import MovieRow from "@/components/movie/MovieRow";
import { getPopularAnime } from "@/lib/anilist";
import { comfortShowIds } from "@/lib/comfort-shows";

import {
  getTrending,
  getPopular,
  getTopRated,
  getGenres,
  getTVShowsByIds,
  getTrendingTV,
  getPopularTV,
  getTopRatedTV,
} from "@/lib/tmdb";

export default async function HomePage() {

  const [
    trending,
    trendingTV,
    anime,
    popular,
    popularTV,
    topRated,
    topRatedTV,
    action,
    comedy,
    drama,
    animation,
    comfortShows,
  ] = await Promise.all([
    getTrending(),
    getTrendingTV(),
    getPopularAnime(1),
    getPopular(),
    getPopularTV(),
    getTopRated(),
    getTopRatedTV(),
    getGenres(28),
    getGenres(35),
    getGenres(18),
    getGenres(16),
    getTVShowsByIds(comfortShowIds),
  ]);

  const featuredMovie = trending.results?.[0] ?? null;
  const featuredTV = trendingTV.results?.[0] ?? null;
  const featuredAnime = anime[0] ?? null;

  const featuredItems: HeroItem[] = [];

  if (featuredMovie) {
    featuredItems.push({
      media: featuredMovie,
      mediaType: "movie",
    });
  }

  if (featuredTV) {
    featuredItems.push({
      media: featuredTV,
      mediaType: "tv",
    });
  }

  if (featuredAnime) {
    featuredItems.push(toAnimeHeroItem(featuredAnime, "Anime"));
  }

  return (
    <main className="min-h-screen bg-background">

      <HeroBanner items={featuredItems} />

      <div className="mx-auto max-w-[1600px] space-y-3 px-4 py-10 sm:px-8 lg:px-10 lg:py-14">

        <MovieRow
          title="My Comfort Show"
          movies={comfortShows}
          type="tv"
          viewMoreHref="/my-comfort-show"
        />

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

      </div>

    </main>
  );
}