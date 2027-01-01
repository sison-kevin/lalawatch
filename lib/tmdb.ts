import { STREAMING_REGION } from "@/lib/streaming-services";

const BASE_URL = process.env.TMDB_BASE_URL;
const API_KEY = process.env.TMDB_API_KEY;

export type TMDBCastMember = {
  id: number;
  name: string;
  character: string;
  profile_path: string | null;
};

export type SimilarTitle = {
  id: number;
  title?: string;
  name?: string;
  poster_path: string | null;
};

export type TMDBPopularTitle = {
  id: number;
  title?: string;
  name?: string;
  overview?: string;
  poster_path: string | null;
  backdrop_path: string | null;
  vote_average: number;
  release_date?: string | null;
  first_air_date?: string | null;
  popularity: number;
  genres?: Array<{ id: number; name: string }>;
  genre_ids?: number[];
  origin_country?: string[];
};

export type TMDBPopularPage = {
  page: number;
  total_pages: number;
  results: TMDBPopularTitle[];
};

export type TMDBWatchProviderTitle = TMDBPopularTitle & {
  media_type: "movie" | "tv";
};

export type TMDBWatchProviderPage = {
  page: number;
  totalPages: number;
  results: TMDBWatchProviderTitle[];
};

export type TMDBTVSeason = {
  season_number: number;
  episode_count: number;
  name: string;
};

export type TMDBTVEpisode = {
  id: number;
  episode_number: number;
  name: string;
  overview: string;
  still_path: string | null;
  vote_average: number;
  runtime: number | null;
  air_date: string | null;
};

export type TMDBTVSeasonDetails = {
  season_number: number;
  name: string;
  episodes: TMDBTVEpisode[];
};

const KOREAN_DRAMA_ORIGIN_COUNTRIES = ["KR"] as const;

const options = {
  headers: {
    Authorization: `Bearer ${process.env.TMDB_API_READ_ACCESS_TOKEN}`,
    accept: "application/json",
  },
};

async function fetchFromTMDB(endpoint: string) {
  const separator = endpoint.includes("?") ? "&" : "?";

  const url = `${BASE_URL}${endpoint}${separator}api_key=${API_KEY}`;

  try {
    const response = await fetch(url);

    if (!response.ok) {
      const error = await response.text();
      console.error(error);
      throw new Error(`TMDB Error ${response.status}`);
    }

    return response.json();

  } catch (error) {
    console.error("FETCH FAILED:", error);
    throw error;
  }
}

export async function getTrending(): Promise<TMDBPopularPage> {
  const response = await fetch(
    `${BASE_URL}/trending/movie/day?api_key=${API_KEY}`
  );

  if (!response.ok) {
    throw new Error("Failed to fetch trending movies");
  }

  const data: TMDBPopularPage = await response.json();
  return data;
}

export async function getPopular(page = 1): Promise<TMDBPopularPage> {
  const data = await fetchFromTMDB(`/movie/popular?page=${page}`);
  return {
    ...data,
    total_pages: Math.min(data.total_pages, 500),
  };
}

export async function getTopRated() {
  const response = await fetch(
    `${BASE_URL}/movie/top_rated?api_key=${API_KEY}`
  );

  return response.json();
}

export async function getMovie(id: number) {
  return fetchFromTMDB(`/movie/${id}`);
}

export async function getSearch(
  query: string,
  page = 1
) {
  return fetchFromTMDB(
    `/search/multi?query=${encodeURIComponent(query)}&page=${page}`
  );
}

export async function getGenres(genreId: number) {
   return fetchFromTMDB(
    `/discover/movie?with_genres=${genreId}`
  );
}

export async function getStudioMovies(
  companyId: number,
  page = 1,
): Promise<TMDBPopularPage> {
  if (!Number.isSafeInteger(companyId) || companyId <= 0) {
    throw new Error("A valid studio company ID is required.");
  }
  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    throw new Error("Studio catalog page must be between 1 and 500.");
  }

  const data: TMDBPopularPage = await fetchFromTMDB(
    `/discover/movie?include_adult=false&language=en-US&page=${page}&sort_by=popularity.desc&with_companies=${companyId}`,
  );
  return {
    ...data,
    total_pages: Math.min(data.total_pages, 500),
  };
}

export async function getTVShowsByIds(ids: number[]): Promise<TMDBPopularTitle[]> {
  return Promise.all(
    ids.map(async (id) => {
      const response = await fetch(
        `${BASE_URL}/tv/${id}?api_key=${API_KEY}`,
        { next: { revalidate: 86400 } },
      );

      if (!response.ok) {
        const error = await response.text();
        console.error(`Could not load comfort show ${id}:`, error);
        throw new Error(`TMDB Error ${response.status} for TV show ${id}`);
      }

      const show: TMDBPopularTitle = await response.json();
      return show;
    }),
  );
}

export async function getAnimeMovies() {
  return fetchFromTMDB(
    "/discover/movie?with_genres=16&with_original_language=ja&sort_by=popularity.desc&include_adult=false",
  );
}

export async function getAnimeTV() {
  return fetchFromTMDB(
    "/discover/tv?with_genres=16&with_original_language=ja&sort_by=popularity.desc&include_adult=false",
  );
}

export async function getKoreanDramas(page = 1): Promise<TMDBPopularPage> {
  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    throw new Error("Korean drama page must be between 1 and 500.");
  }

  const originCountries = KOREAN_DRAMA_ORIGIN_COUNTRIES.join("|");
  const today = new Date().toISOString().slice(0, 10);
  const data: TMDBPopularPage = await fetchFromTMDB(
    `/discover/tv?first_air_date.lte=${today}&include_adult=false&language=en-US&page=${page}&sort_by=first_air_date.desc&with_genres=18&without_genres=16&with_origin_country=${originCountries}`,
  );
  return {
    ...data,
    total_pages: Math.min(data.total_pages, 500),
  };
}

export function prioritizeTrendingKoreanDramas(
  popular: TMDBPopularPage,
  trending: TMDBPopularPage,
): TMDBPopularPage {
  const originCountries = new Set<string>(KOREAN_DRAMA_ORIGIN_COUNTRIES);
  const trendingKoreanDramas = trending.results.filter(
    (show) =>
      show.genre_ids?.includes(18) &&
      !show.genre_ids.includes(16) &&
      show.origin_country?.some((country) => originCountries.has(country)),
  );
  const trendingIds = new Set(trendingKoreanDramas.map((show) => show.id));
  const remainingSlots = Math.max(0, 20 - trendingKoreanDramas.length);

  return {
    ...popular,
    results: [
      ...trendingKoreanDramas,
      ...popular.results
        .filter((show) => !trendingIds.has(show.id))
        .slice(0, remainingSlots),
    ],
  };
}

export async function getSimilar(id: number) {
  return fetchFromTMDB(`/movie/${id}/similar`);
}

export async function getTrendingTV(page = 1): Promise<TMDBPopularPage> {
  return fetchFromTMDB(`/trending/tv/day?page=${page}`);
}

export async function getPopularTV(page = 1): Promise<TMDBPopularPage> {
  const data = await fetchFromTMDB(`/tv/popular?page=${page}`);
  return {
    ...data,
    total_pages: Math.min(data.total_pages, 500),
  };
}

export async function getTitlesByProvider(
  providerId: number,
  page = 1,
): Promise<TMDBWatchProviderPage> {
  if (!Number.isSafeInteger(providerId) || providerId <= 0) {
    throw new Error("A valid streaming provider ID is required.");
  }
  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    throw new Error("Streaming provider page must be between 1 and 500.");
  }

  const discoverOptions =
    `include_adult=false&language=en-US&page=${page}&sort_by=popularity.desc` +
    `&watch_region=${STREAMING_REGION}&with_watch_monetization_types=flatrate` +
    `&with_watch_providers=${providerId}`;
  const [movies, shows] = await Promise.all([
    fetchFromTMDB(`/discover/movie?${discoverOptions}`),
    fetchFromTMDB(`/discover/tv?${discoverOptions}`),
  ]);

  const results: TMDBWatchProviderTitle[] = [
    ...movies.results.map((item: TMDBPopularTitle) => ({
      ...item,
      media_type: "movie" as const,
    })),
    ...shows.results.map((item: TMDBPopularTitle) => ({
      ...item,
      media_type: "tv" as const,
    })),
  ].sort((first, second) => second.popularity - first.popularity);

  return {
    page,
    totalPages: Math.min(
      500,
      Math.max(movies.total_pages, shows.total_pages),
    ),
    results,
  };
}

export async function getTopRatedTV() {
  return fetchFromTMDB("/tv/top_rated");
}

export async function getMovieDetails(id: number) {
  return fetchFromTMDB(
    `/movie/${id}?append_to_response=credits,similar`
  );
}

export async function getTVShow(id: number) {
  return fetchFromTMDB(
    `/tv/${id}?append_to_response=credits,similar`
  );
}

export async function getTVSeason(id: number, seasonNumber: number) {
  return fetchFromTMDB(`/tv/${id}/season/${seasonNumber}`);
}



export async function getVideos(
  id: number,
  type: "movie" | "tv"
) {
  const res = await fetch(
    `${BASE_URL}/${type}/${id}/videos?api_key=${process.env.TMDB_API_KEY}&language=en-US`,
    {
      next: {
        revalidate: 3600,
      },
    }
  );

  if (!res.ok) {
    console.error(
      `Failed to fetch ${type} videos for ${id}: ${res.status}`
    );

    return {
      results: [],
    };
  }

  return res.json();
}

export async function getMovieVideos(movieId: number) {
  const res = await fetch(
    `${BASE_URL}/movie/${movieId}/videos?api_key=${API_KEY}`,
    {
      next: {
        revalidate: 3600,
      },
    }
  );

 if (!res.ok) {
  if (res.status === 404) {
    // Movie has no video information
    return {
      results: [],
    };
  }

  console.error(
    `Failed to fetch movie videos for ${movieId}: ${res.status}`
  );

  throw new Error(`Failed to fetch movie videos: ${res.status}`);
}

  return res.json();
}