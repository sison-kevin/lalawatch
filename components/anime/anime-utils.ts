import type { HeroItem } from "@/components/layout/HeroBanner";
import type { AniListAnime, AniListAnimeSummary } from "@/lib/anilist";

export function getAnimeTitle(anime: Pick<AniListAnimeSummary, "title">) {
  return (
    anime.title.english ||
    anime.title.romaji ||
    anime.title.native ||
    "Untitled anime"
  );
}

export function getAnimeImage(
  anime: Pick<AniListAnimeSummary, "coverImage">,
) {
  return (
    anime.coverImage.extraLarge ||
    anime.coverImage.large ||
    anime.coverImage.medium
  );
}

export function getAnimeDescription(description: string) {
  return description
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(?:p|div|li)>/gi, "\n\n")
    .replace(/<[^>]*>/g, "")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/&quot;/gi, '"')
    .replace(/&#0?39;|&apos;/gi, "'")
    .replace(/&lt;/gi, "<")
    .replace(/&gt;/gi, ">")
    .replace(/[ \t]+\n/g, "\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

export function getAnimeWatchHref(
  anime: Pick<AniListAnimeSummary, "id" | "format">,
  episode = 1,
) {
  const params = new URLSearchParams({
    episode: String(episode),
    fullscreen: "1",
    autoplay: "true",
  });

  if (anime.format !== "MOVIE") {
    params.set("nextEpisode", "true");
    params.set("episodeSelector", "true");
    params.set("autoplayNextEpisode", "true");
  }

  return `/watch/anime/${anime.id}?${params.toString()}`;
}

export function toAnimeHeroItem(
  anime: AniListAnime,
  tabLabel: string,
): HeroItem {
  const mediaType = anime.format === "MOVIE" ? "movie" : "tv";
  const title = getAnimeTitle(anime);
  const year = anime.seasonYear?.toString();

  return {
    mediaType,
    tabLabel,
    backdropUrl: anime.bannerImage || getAnimeImage(anime),
    detailsHref: `/anime/${anime.id}`,
    playHref: getAnimeWatchHref(anime),
    trailerKey:
      anime.trailer?.site?.toLowerCase() === "youtube"
        ? anime.trailer.id?.trim() || null
        : null,
    media: {
      id: anime.id,
      title: mediaType === "movie" ? title : undefined,
      name: mediaType === "tv" ? title : undefined,
      overview: anime.description
        ? getAnimeDescription(anime.description)
        : null,
      vote_average:
        anime.averageScore === null ? undefined : anime.averageScore / 10,
      release_date: mediaType === "movie" ? year : undefined,
      first_air_date: mediaType === "tv" ? year : undefined,
      runtime:
        mediaType === "movie" ? anime.duration ?? undefined : undefined,
      episode_run_time:
        mediaType === "tv" && anime.duration ? [anime.duration] : undefined,
      genres: anime.genres.map((name) => ({ name })),
    },
  };
}
