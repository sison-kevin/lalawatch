"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ChevronRight, SkipForward, X } from "lucide-react";
import type { TMDBTVSeason } from "@/lib/tmdb";

const VIDY_ORIGIN = "https://www.vidy.st";

type StreamingPlayerCommonProps = {
  title: string;
  seasons?: TMDBTVSeason[];
  initialSeason?: number;
  initialEpisode?: number;
  fullscreen?: boolean;
  detailsHref?: string;
  color?: string;
  progress?: number;
  autoplay?: boolean;
  nextEpisode?: boolean;
  episodeSelector?: boolean;
  autoplayNextEpisode?: boolean;
};

type StreamingPlayerProps = StreamingPlayerCommonProps &
  (
    | {
        mediaType: "movie" | "tv";
        tmdbId: number;
        anilistId?: never;
        animeEpisodeCount?: never;
        animeHasNextEpisode?: never;
      }
    | {
        mediaType: "anime";
        anilistId: number;
        animeEpisodeCount?: number;
        animeHasNextEpisode: boolean;
        tmdbId?: never;
      }
  );

export default function StreamingPlayer({
  tmdbId,
  anilistId,
  animeEpisodeCount,
  animeHasNextEpisode,
  title,
  mediaType,
  seasons = [],
  initialSeason,
  initialEpisode,
  fullscreen = false,
  detailsHref,
  color,
  progress,
  autoplay = true,
  nextEpisode = false,
  episodeSelector = false,
  autoplayNextEpisode = false,
}: StreamingPlayerProps) {
  const availableSeasons = seasons.filter(
    (season) => season.season_number > 0 && season.episode_count > 0,
  );
  const startingSeason =
    initialSeason !== undefined &&
    availableSeasons.some(
      (season) => season.season_number === initialSeason,
    )
      ? initialSeason
      : availableSeasons[0]?.season_number ?? 1;
  const startingSeasonInfo = availableSeasons.find(
    (season) => season.season_number === startingSeason,
  );
  const startingEpisodeCount =
    mediaType === "anime"
      ? animeEpisodeCount ?? 0
      : startingSeasonInfo?.episode_count ?? 0;
  const startingEpisode =
    typeof initialEpisode === "number" &&
    Number.isSafeInteger(initialEpisode) &&
    initialEpisode > 0 &&
    (mediaType === "anime"
      ? startingEpisodeCount === 0 || initialEpisode <= startingEpisodeCount
      : initialEpisode <= startingEpisodeCount)
      ? initialEpisode
      : 1;
  const [seasonNumber, setSeasonNumber] = useState(
    startingSeason,
  );
  const [episodeNumber, setEpisodeNumber] = useState(startingEpisode);
  const [playbackProgress, setPlaybackProgress] = useState(progress ?? 0);
  const iframeRef = useRef<HTMLIFrameElement>(null);

  const selectedSeason = availableSeasons.find(
    (season) => season.season_number === seasonNumber,
  );
  const mediaId = mediaType === "anime" ? anilistId : tmdbId;
  const episodeCount =
    mediaType === "anime"
      ? animeEpisodeCount ?? 0
      : selectedSeason?.episode_count ?? 0;
  const canAdvanceAnimeEpisode =
    mediaType === "anime" &&
    animeHasNextEpisode &&
    (episodeCount === 0 || episodeNumber < episodeCount);
  const validId =
    Number.isSafeInteger(mediaId) && mediaId > 0
      ? encodeURIComponent(String(mediaId))
      : null;

  const progressKey =
    `lalawatch:progress:${mediaType}:${mediaId}:` +
    `${seasonNumber}:${episodeNumber}`;
  const [loadedProgressKey, setLoadedProgressKey] = useState<string | null>(
    progress !== undefined ? progressKey : null,
  );
  const progressReady = loadedProgressKey === progressKey;

  useEffect(() => {
    let active = true;
    let nextProgress = progress ?? 0;

    if (progress === undefined) {
      try {
        const savedProgress = Number(window.localStorage.getItem(progressKey));
        nextProgress =
          Number.isFinite(savedProgress) && savedProgress > 0
            ? savedProgress
            : 0;
      } catch (error) {
        console.error("Could not read saved playback progress:", error);
      }
    }

    queueMicrotask(() => {
      if (!active) return;
      setPlaybackProgress(nextProgress);
      setLoadedProgressKey(progressKey);
    });

    return () => {
      active = false;
    };
  }, [progress, progressKey]);

  useEffect(() => {
    function handlePlayerMessage(event: MessageEvent<unknown>) {
      if (
        event.origin !== VIDY_ORIGIN ||
        event.source !== iframeRef.current?.contentWindow ||
        typeof event.data !== "string"
      ) {
        return;
      }

      let payload: unknown;
      try {
        payload = JSON.parse(event.data);
      } catch {
        return;
      }

      if (!payload || typeof payload !== "object") return;
      const message = payload as {
        type?: unknown;
        event?: unknown;
        currentTime?: unknown;
      };
      if (
        (message.type !== undefined && message.type !== "PLAYER_EVENT") ||
        !["timeupdate", "play", "pause", "ended"].includes(
          String(message.event),
        )
      ) {
        return;
      }

      if (message.event === "ended") {
        try {
          window.localStorage.removeItem(progressKey);
        } catch (error) {
          console.error("Could not clear saved playback progress:", error);
        }
        return;
      }

      const currentTime = message.currentTime;
      if (
        typeof currentTime !== "number" ||
        !Number.isFinite(currentTime) ||
        currentTime < 0
      ) {
        return;
      }

      try {
        window.localStorage.setItem(progressKey, String(currentTime));
      } catch (error) {
        console.error("Could not save playback progress:", error);
      }
    }

    window.addEventListener("message", handlePlayerMessage);
    return () => window.removeEventListener("message", handlePlayerMessage);
  }, [progressKey]);

  let embedUrl: string | null = null;
  if (validId && mediaType === "movie") {
    embedUrl = `${VIDY_ORIGIN}/movie/${validId}`;
  } else if (
    validId &&
    mediaType === "tv" &&
    (!selectedSeason || episodeNumber <= episodeCount)
  ) {
    embedUrl = `${VIDY_ORIGIN}/tv/${validId}/${seasonNumber}/${episodeNumber}`;
  } else if (validId && mediaType === "anime") {
    embedUrl = `${VIDY_ORIGIN}/anime/${validId}/${episodeNumber}`;
  }

  if (embedUrl) {
    const params = new URLSearchParams();
    const safeColor =
      typeof color === "string" && /^#?[0-9a-f]{6}$/i.test(color)
        ? color.replace(/^#/, "").toUpperCase()
        : "DC2626";
    params.set("color", safeColor);
    if (progressReady && playbackProgress > 0) {
      params.set("progress", String(Math.floor(playbackProgress)));
    }
    if (autoplay) params.set("autoplay", "true");
    if (nextEpisode) params.set("nextEpisode", "true");
    if (episodeSelector) params.set("episodeSelector", "true");
    if (autoplayNextEpisode) params.set("autoplayNextEpisode", "true");

    const query = params.toString();
    embedUrl = `${embedUrl}?${query}`;
  }

  const seasonEpisodeControls =
    mediaType === "tv" && availableSeasons.length > 0 ? (
      <div className="flex flex-wrap gap-2 sm:gap-3">
        <label className="sr-only" htmlFor="player-season">
          Season
        </label>
        <select
          id="player-season"
          value={seasonNumber}
          onChange={(event) => {
            setSeasonNumber(Number(event.target.value));
            setEpisodeNumber(1);
          }}
          className="max-w-[42vw] rounded-lg border border-white/15 bg-zinc-900/90 px-3 py-2 text-sm text-white outline-none focus:border-red-400 sm:max-w-none sm:px-4 sm:py-3"
        >
          {availableSeasons.map((season) => (
            <option key={season.season_number} value={season.season_number}>
              {season.name || `Season ${season.season_number}`}
            </option>
          ))}
        </select>

        <label className="sr-only" htmlFor="player-episode">
          Episode
        </label>
        <select
          id="player-episode"
          value={episodeNumber}
          onChange={(event) => setEpisodeNumber(Number(event.target.value))}
          className="max-w-[42vw] rounded-lg border border-white/15 bg-zinc-900/90 px-3 py-2 text-sm text-white outline-none focus:border-red-400 sm:max-w-none sm:px-4 sm:py-3"
        >
          {Array.from({ length: episodeCount }, (_, index) => index + 1).map(
            (episode) => (
              <option key={episode} value={episode}>
                Episode {episode}
              </option>
            ),
          )}
        </select>
      </div>
    ) : null;
  const animeEpisodeControls =
    mediaType === "anime" ? (
      <div className="flex flex-wrap items-center gap-2 sm:gap-3">
        <label
          htmlFor="player-episode"
          className="text-sm font-medium text-zinc-300"
        >
          Episode
        </label>
        {episodeCount > 0 ? (
          <select
            id="player-episode"
            value={episodeNumber}
            onChange={(event) => setEpisodeNumber(Number(event.target.value))}
            className="max-w-[42vw] rounded-lg border border-white/15 bg-zinc-900/90 px-3 py-2 text-sm text-white outline-none focus:border-red-400 sm:max-w-none sm:px-4 sm:py-3"
          >
            {Array.from({ length: episodeCount }, (_, index) => index + 1).map(
              (episode) => (
                <option key={episode} value={episode}>
                  Episode {episode}
                </option>
              ),
            )}
          </select>
        ) : (
          <input
            id="player-episode"
            type="number"
            min={1}
            step={1}
            value={episodeNumber}
            onChange={(event) => {
              const nextEpisode = Number(event.target.value);
              if (Number.isSafeInteger(nextEpisode) && nextEpisode > 0) {
                setEpisodeNumber(nextEpisode);
              }
            }}
            className="w-24 rounded-lg border border-white/15 bg-zinc-900/90 px-3 py-2 text-sm text-white outline-none focus:border-red-400 sm:px-4 sm:py-3"
          />
        )}
        {animeHasNextEpisode && (
          <>
            <button
              type="button"
              onClick={() => setEpisodeNumber((current) => current + 1)}
              disabled={!canAdvanceAnimeEpisode}
              aria-label={`Play episode ${episodeNumber + 1}`}
              className="inline-flex min-h-10 items-center gap-1.5 rounded-full border border-white/15 bg-white/10 px-3 py-2 text-xs font-semibold text-white transition hover:bg-white/20 disabled:cursor-not-allowed disabled:opacity-40 sm:px-4 sm:text-sm"
            >
              <SkipForward size={15} />
              Next episode
              <ChevronRight size={15} />
            </button>
            <span className="rounded-full border border-white/15 bg-black/30 px-3 py-2 text-xs font-semibold text-zinc-200">
              Auto-next {autoplayNextEpisode ? "on" : "off"}
            </span>
          </>
        )}
      </div>
    ) : null;
  const episodeControls =
    mediaType === "anime" ? animeEpisodeControls : seasonEpisodeControls;

  return (
    <section
      id="player"
      className={
        fullscreen
          ? "fixed inset-0 z-[100] h-[100dvh] w-screen overflow-hidden bg-black"
          : "mx-auto w-full max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8"
      }
    >
      {fullscreen ? (
        <div className="absolute inset-x-0 top-0 z-20 flex flex-wrap items-center justify-between gap-3 bg-gradient-to-b from-black/90 to-transparent px-4 pb-10 pt-[max(1rem,env(safe-area-inset-top))] sm:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href={
                detailsHref ??
                (mediaType === "anime"
                  ? `/anime/${anilistId}`
                  : mediaType === "movie"
                    ? `/movies/${tmdbId}`
                    : `/tv-shows/${tmdbId}`)
              }
              onClick={() => {
                if (document.fullscreenElement) {
                  void document.exitFullscreen().catch((error: unknown) => {
                    console.error("Could not exit browser fullscreen:", error);
                  });
                }
              }}
              aria-label="Exit full-screen player"
              className="shrink-0 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
            >
              <X size={20} />
            </Link>
            <div className="min-w-0">
              <p className="text-xs font-semibold uppercase tracking-wider text-zinc-300">
                Now playing
              </p>
              <h1 className="truncate font-bold text-white">
                {title}
                {mediaType === "tv"
                  ? ` · S${seasonNumber} E${episodeNumber}`
                  : mediaType === "anime"
                    ? ` · E${episodeNumber}`
                    : ""}
              </h1>
            </div>
          </div>
          {episodeControls}
        </div>
      ) : (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300">
              Now playing
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">{title}</h2>
          </div>
          {episodeControls}
        </div>
      )}

      {embedUrl && progressReady ? (
        <>
          <div
            className={
              fullscreen
                ? "absolute inset-0 bg-black"
                : "relative aspect-video overflow-hidden rounded-2xl border border-white/10 bg-black shadow-2xl"
            }
          >
            <iframe
              key={embedUrl}
              ref={iframeRef}
              src={embedUrl}
              title={`${title} ${mediaType === "tv" ? `season ${seasonNumber} episode ${episodeNumber}` : ""} player`}
              className="absolute inset-0 h-full w-full"
              allow="encrypted-media; autoplay *; fullscreen *"
              allowFullScreen
              loading="lazy"
              referrerPolicy="origin"
            />
          </div>
          {!fullscreen && (
            <div className="mt-3 text-right">
              <a
                href={embedUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-sm font-medium text-zinc-400 underline underline-offset-4 transition hover:text-white"
              >
                Open player in a new tab
              </a>
            </div>
          )}
        </>
      ) : (
        <div
          className={
            fullscreen
              ? "absolute inset-0 flex items-center justify-center px-6 pt-20 text-center text-zinc-400"
              : "flex aspect-video items-center justify-center rounded-2xl border border-white/10 bg-zinc-950 px-6 text-center text-zinc-400"
          }
        >
          {embedUrl && !progressReady
            ? "Restoring playback..."
            : mediaType === "tv"
            ? "Episode information is not available for this series."
            : mediaType === "anime"
              ? "This title cannot be played because its AniList ID is invalid."
              : "This title cannot be played because its TMDB ID is invalid."}
        </div>
      )}

    </section>
  );
}
