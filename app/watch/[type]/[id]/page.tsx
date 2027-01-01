import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import StreamingPlayer from "@/components/player/StreamingPlayer";
import {
  getAnimeDescription,
  getAnimeImage,
  getAnimeTitle,
} from "@/components/anime/anime-utils";
import { getAnimeById } from "@/lib/anilist";
import {
  getMovieDetails,
  getTVShow,
  type TMDBTVSeason,
} from "@/lib/tmdb";
import { getStreamingPlayerId } from "@/lib/streaming-players";

type Props = {
  params: Promise<{
    type: string;
    id: string;
  }>;
  searchParams: Promise<{
    season?: string | string[];
    episode?: string | string[];
    fullscreen?: string | string[];
    color?: string | string[];
    progress?: string | string[];
    autoplay?: string | string[];
    nextEpisode?: string | string[];
    episodeSelector?: string | string[];
    autoplayNextEpisode?: string | string[];
    player?: string | string[];
  }>;
};

function queryValue(value: string | string[] | undefined) {
  return Array.isArray(value) ? value[0] : value;
}

export default async function WatchPage({ params, searchParams }: Props) {
  const [{ type, id }, query] = await Promise.all([params, searchParams]);
  const mediaId = Number(id);

  if (
    (type !== "movie" && type !== "tv" && type !== "anime") ||
    !Number.isSafeInteger(mediaId) ||
    mediaId <= 0
  ) {
    notFound();
  }

  let title: string;
  let overview: string | null;
  let backdropUrl: string | null;
  let seasons: TMDBTVSeason[] = [];
  let animeEpisodeCount: number | undefined;
  let animeFormat: string | null = null;

  if (type === "movie") {
    const movie = await getMovieDetails(mediaId);
    title = movie.title || "Movie";
    overview = movie.overview ?? null;
    backdropUrl = movie.backdrop_path
      ? `https://image.tmdb.org/t/p/original${movie.backdrop_path}`
      : null;
  } else if (type === "tv") {
    const show = await getTVShow(mediaId);
    title = show.name || "TV show";
    overview = show.overview ?? null;
    backdropUrl = show.backdrop_path
      ? `https://image.tmdb.org/t/p/original${show.backdrop_path}`
      : null;
    seasons = (show.seasons ?? []) as TMDBTVSeason[];
  } else {
    const anime = await getAnimeById(mediaId);
    if (!anime) notFound();

    title = getAnimeTitle(anime);
    overview = anime.description
      ? getAnimeDescription(anime.description)
      : null;
    backdropUrl = anime.bannerImage || getAnimeImage(anime);
    animeEpisodeCount = anime.episodes ?? undefined;
    animeFormat = anime.format;
  }

  const seasonValue = Number(queryValue(query.season));
  const episodeValue = Number(queryValue(query.episode));
  const progressValue = Number(queryValue(query.progress));
  const initialSeason =
    Number.isSafeInteger(seasonValue) && seasonValue > 0
      ? seasonValue
      : undefined;
  const initialEpisode =
    Number.isSafeInteger(episodeValue) && episodeValue > 0
      ? episodeValue
      : undefined;
  const initialProgress =
    Number.isFinite(progressValue) && progressValue >= 0
    ? progressValue
    : undefined;
  const provider = getStreamingPlayerId(
    queryValue(query.player),
    type,
  );
  const optionEnabled = (
    value: string | string[] | undefined,
    defaultValue = false,
  ) => {
    const option = queryValue(value);
    return option === undefined ? defaultValue : option === "true";
  };
  const animeEpisodeOptionsEnabled =
    type === "anime" && animeFormat !== "MOVIE";
  const detailsHref =
    type === "movie"
      ? `/movies/${mediaId}`
      : type === "tv"
        ? `/tv-shows/${mediaId}`
        : `/anime/${mediaId}`;
  const playerMediaProps =
    type === "anime"
      ? {
          mediaType: "anime" as const,
          anilistId: mediaId,
          animeEpisodeCount,
        }
      : type === "movie"
        ? {
            mediaType: "movie" as const,
            tmdbId: mediaId,
          }
        : {
            mediaType: "tv" as const,
            tmdbId: mediaId,
          };
  const fullscreen = queryValue(query.fullscreen) === "1";
  const player = (
    <StreamingPlayer
      {...playerMediaProps}
      title={title}
      backdropUrl={backdropUrl}
      seasons={seasons}
      initialSeason={initialSeason}
      initialEpisode={initialEpisode}
      fullscreen={fullscreen}
      detailsHref={detailsHref}
      color={queryValue(query.color)}
      progress={initialProgress}
      autoplay={queryValue(query.autoplay) !== "false"}
      nextEpisode={optionEnabled(
        query.nextEpisode,
        animeEpisodeOptionsEnabled,
      )}
      episodeSelector={optionEnabled(
        query.episodeSelector,
        animeEpisodeOptionsEnabled,
      )}
      autoplayNextEpisode={optionEnabled(
        query.autoplayNextEpisode,
        animeEpisodeOptionsEnabled,
      )}
      provider={provider}
    />
  );

  if (fullscreen) {
    return <main className="bg-black text-white">{player}</main>;
  }

  return (
    <main className="min-h-screen bg-black text-white">
      <section className="relative isolate flex min-h-[360px] items-end overflow-hidden bg-zinc-950 sm:min-h-[420px]">
        {backdropUrl ? (
          <Image
            src={backdropUrl}
            alt=""
            fill
            priority
            sizes="100vw"
            className="object-cover object-center"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 via-zinc-950 to-black" />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/60 to-black/20" />
        <div className="absolute inset-0 bg-gradient-to-r from-black/70 to-transparent" />

        <div className="relative mx-auto w-full max-w-7xl px-5 pb-10 pt-28 sm:px-8 sm:pb-14">
          <Link
            href={detailsHref}
            className="inline-flex items-center rounded-full border border-white/25 bg-black/30 px-4 py-2 text-sm font-medium text-white backdrop-blur transition hover:bg-white/15"
          >
            Back to details
          </Link>
          <p className="mt-8 text-sm font-semibold uppercase tracking-[0.2em] text-red-300">
            {type === "movie"
              ? "Movie player"
              : type === "anime"
                ? "Anime player"
                : "TV show player"}
          </p>
          <h1 className="mt-3 max-w-4xl text-4xl font-black tracking-tight sm:text-5xl md:text-6xl">
            {title}
          </h1>
          {overview && (
            <p className="mt-4 line-clamp-3 max-w-3xl text-base leading-7 text-zinc-200 sm:text-lg">
              {overview}
            </p>
          )}
        </div>
      </section>

      {player}
    </main>
  );
}
