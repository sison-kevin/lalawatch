export type AniListAnimeSummary = {
  id: number;
  type: string;
  title: {
    english: string | null;
    romaji: string | null;
    native: string | null;
  };
  coverImage: {
    extraLarge: string | null;
    large: string | null;
    medium: string | null;
  };
  averageScore: number | null;
  popularity?: number | null;
  episodes: number | null;
  seasonYear: number | null;
  format: string | null;
};

export type AniListAnime = AniListAnimeSummary & {
  idMal: number | null;
  description: string | null;
  bannerImage: string | null;
  duration: number | null;
  genres: string[];
  trailer: {
    id: string | null;
    site: string | null;
  } | null;
};

export type AniListCharacterCredit = {
  role: string;
  node: {
    id: number;
    name: { full: string | null };
    image: { large: string | null };
  };
  voiceActors: {
    id: number;
    name: { full: string | null };
    image: { large: string | null };
  }[];
};

export type AniListAnimeRecommendation = {
  id: number;
  mediaRecommendation: AniListAnimeSummary | null;
};

export type AniListAnimeDetails = AniListAnime & {
  characters: { edges: AniListCharacterCredit[] };
  recommendations: { nodes: AniListAnimeRecommendation[] };
};

type AniListResponse<T> = {
  data?: T;
  errors?: { message: string }[];
};

type AnimePageData = {
  Page: {
    pageInfo: {
      currentPage: number;
      lastPage: number;
      hasNextPage: boolean;
    };
    media: AniListAnime[];
  };
};

type AnimeSearchPageData = {
  Page: {
    media: AniListAnimeSummary[];
  };
};

type AnimeDetailsData = {
  Media: AniListAnimeDetails | null;
};

const ANILIST_ENDPOINT = "https://graphql.anilist.co";

const animeFields = `
  id
  type
  idMal
  title { english romaji native }
  description(asHtml: false)
  coverImage { extraLarge large medium }
  bannerImage
  averageScore
  popularity
  episodes
  duration
  seasonYear
  format
  genres
  trailer { id site }
`;

const animeDetailsFields = `
  ${animeFields}
  characters(page: 1, perPage: 12, sort: ROLE) {
    edges {
      role
      node {
        id
        name { full }
        image { large }
      }
      voiceActors(language: JAPANESE) {
        id
        name { full }
        image { large }
      }
    }
  }
  recommendations(page: 1, perPage: 12) {
    nodes {
      id
      mediaRecommendation {
        id
        type
        title { english romaji native }
        coverImage { extraLarge large medium }
        averageScore
        episodes
        seasonYear
        format
      }
    }
  }
`;

async function fetchPopularAnimePage(page: number, perPage: number) {
  const data = await requestAniList<AnimePageData>(
    `query PopularAnime($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        pageInfo { currentPage lastPage hasNextPage }
        media(type: ANIME, sort: POPULARITY_DESC, isAdult: false) {
          ${animeFields}
        }
      }
    }`,
    { page, perPage },
  );

  return {
    results: data.Page.media,
    page: data.Page.pageInfo.currentPage,
    totalPages: data.Page.pageInfo.lastPage,
    hasNextPage: data.Page.pageInfo.hasNextPage,
  };
}

async function requestAniList<T>(
  query: string,
  variables: Record<string, string | number>,
): Promise<T> {
  const response = await fetch(ANILIST_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify({ query, variables }),
    next: { revalidate: 3600 },
  });

  if (!response.ok) {
    throw new Error(`AniList request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as AniListResponse<T>;
  if (payload.errors?.length) {
    throw new Error(
      `AniList GraphQL error: ${payload.errors
        .map((error) => error.message)
        .join("; ")}`,
    );
  }
  if (!payload.data) {
    throw new Error("AniList response did not contain data.");
  }

  return payload.data;
}

export async function getPopularAnime(perPage = 20, page = 1) {
  const data = await fetchPopularAnimePage(page, perPage);
  return data.results;
}

export async function getPopularAnimePage(page = 1, perPage = 50) {
  return fetchPopularAnimePage(page, perPage);
}

export async function getTrendingAnime() {
  const data = await requestAniList<{
    Page: { media: AniListAnimeSummary[] };
  }>(
    `query TrendingAnime($page: Int, $perPage: Int) {
      Page(page: $page, perPage: $perPage) {
        media(type: ANIME, sort: TRENDING_DESC, isAdult: false) {
          ${animeFields}
        }
      }
    }`,
    { page: 1, perPage: 10 },
  );

  return data.Page.media;
}

export async function searchAnime(query: string, page = 1) {
  const data = await requestAniList<AnimeSearchPageData>(
    `query SearchAnime($search: String, $page: Int) {
      Page(page: $page, perPage: 8) {
        media(search: $search, type: ANIME, sort: SEARCH_MATCH, isAdult: false) {
          id
          type
          title { english romaji native }
          coverImage { extraLarge large medium }
          averageScore
          popularity
          episodes
          seasonYear
          format
        }
      }
    }`,
    { search: query, page },
  );

  return data.Page.media;
}

export async function getAnimeById(id: number) {
  const data = await requestAniList<AnimeDetailsData>(
    `query AnimeDetails($id: Int) {
      Media(id: $id, type: ANIME) {
        ${animeDetailsFields}
      }
    }`,
    { id },
  );

  return data.Media;
}
