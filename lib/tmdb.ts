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
};

export type TMDBPopularPage = {
  page: number;
  total_pages: number;
  results: TMDBPopularTitle[];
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

export async function getSimilar(id: number) {
  return fetchFromTMDB(`/movie/${id}/similar`);
}

export async function getTrendingTV(): Promise<TMDBPopularPage> {
  return fetchFromTMDB("/trending/tv/day");
}

export async function getPopularTV(page = 1): Promise<TMDBPopularPage> {
  const data = await fetchFromTMDB(`/tv/popular?page=${page}`);
  return {
    ...data,
    total_pages: Math.min(data.total_pages, 500),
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