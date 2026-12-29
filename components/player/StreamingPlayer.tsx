"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { TMDBTVSeason } from "@/lib/tmdb";
import {
  removeContinueWatchingEntry,
  saveContinueWatchingEntry,
  syncVidyMediaHistory,
} from "@/lib/continue-watching";

const VIDY_ORIGINS = new Set(["https://vidy.st", "https://www.vidy.st"]);

type StreamingPlayerCommonProps = {
  title: string;
  backdropUrl?: string | null;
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
  onExit?: () => void;
};

type StreamingPlayerProps = StreamingPlayerCommonProps &
  (
    | {
        mediaType: "movie" | "tv";
        tmdbId: number;
        anilistId?: never;
        animeEpisodeCount?: never;
      }
    | {
        mediaType: "anime";
        anilistId: number;
        animeEpisodeCount?: number;
        tmdbId?: never;
      }
  );

export default function StreamingPlayer({
  tmdbId,
  anilistId,
  animeEpisodeCount,
  title,
  backdropUrl = null,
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
  onExit,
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
  const [seasonNumber] = useState(startingSeason);
  const [episodeNumber] = useState(startingEpisode);
  const [playbackProgress, setPlaybackProgress] = useState(progress ?? 0);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lastContinueWatchingCheckpoint = useRef(-1);

  const selectedSeason = availableSeasons.find(
    (season) => season.season_number === seasonNumber,
  );
  const mediaId = mediaType === "anime" ? anilistId : tmdbId;
  const episodeCount =
    mediaType === "anime"
      ? animeEpisodeCount ?? 0
      : selectedSeason?.episode_count ?? 0;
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
        !VIDY_ORIGINS.has(event.origin) ||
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
        duration?: unknown;
        data?: unknown;
      };
      if (message.type === "MEDIA_DATA") {
        if (typeof message.data === "string") {
          syncVidyMediaHistory(message.data);
        }
        return;
      }

      if (
        (message.type !== undefined && message.type !== "PLAYER_EVENT") ||
        !["timeupdate", "play", "pause", "ended"].includes(
          String(message.event),
        )
      ) {
        return;
      }

      if (message.event === "ended") {
        removeContinueWatchingEntry({
          mediaType,
          mediaId,
          ...(mediaType === "tv" ? { seasonNumber, episodeNumber } : {}),
          ...(mediaType === "anime" ? { episodeNumber } : {}),
        });
        return;
      }

      const currentTime = message.currentTime;
      const duration =
        typeof message.duration === "number" &&
        Number.isFinite(message.duration) &&
        message.duration > 0
          ? message.duration
          : undefined;
      if (message.event === "play") {
        let resumeTime =
          typeof currentTime === "number" &&
          Number.isFinite(currentTime) &&
          currentTime >= 0
            ? currentTime
            : 0;
        if (resumeTime === 0) {
          try {
            const savedProgress = Number(
              window.localStorage.getItem(progressKey),
            );
            resumeTime =
              Number.isFinite(savedProgress) && savedProgress > 0
                ? savedProgress
                : 1;
          } catch (error) {
            console.error("Could not read saved playback progress:", error);
            resumeTime = 1;
          }
        }

        try {
          window.localStorage.setItem(progressKey, String(resumeTime));
        } catch (error) {
          console.error("Could not save playback progress:", error);
        }
        saveContinueWatchingEntry({
          mediaType,
          mediaId,
          title,
          backdropUrl,
          ...(mediaType === "tv" ? { seasonNumber, episodeNumber } : {}),
          ...(mediaType === "anime" ? { episodeNumber } : {}),
          currentTime: resumeTime,
          duration,
          updatedAt: Date.now(),
        });
        lastContinueWatchingCheckpoint.current = Math.floor(resumeTime / 10);
        return;
      }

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

      const checkpoint = Math.floor(currentTime / 10);
      if (currentTime >= 1 && checkpoint > lastContinueWatchingCheckpoint.current) {
        lastContinueWatchingCheckpoint.current = checkpoint;
        saveContinueWatchingEntry({
          mediaType,
          mediaId,
          title,
          backdropUrl,
          ...(mediaType === "tv" ? { seasonNumber, episodeNumber } : {}),
          ...(mediaType === "anime" ? { episodeNumber } : {}),
          currentTime,
          duration,
          updatedAt: Date.now(),
        });
      }
    }

    window.addEventListener("message", handlePlayerMessage);
    return () => window.removeEventListener("message", handlePlayerMessage);
  }, [
    backdropUrl,
    episodeNumber,
    mediaId,
    mediaType,
    progressKey,
    seasonNumber,
    title,
  ]);

  let embedUrl: string | null = null;
  if (validId && mediaType === "movie") {
    embedUrl = `https://vidy.st/movie/${validId}`;
  } else if (
    validId &&
    mediaType === "tv" &&
    (!selectedSeason || episodeNumber <= episodeCount)
  ) {
    embedUrl = `https://vidy.st/tv/${validId}/${seasonNumber}/${episodeNumber}`;
  } else if (validId && mediaType === "anime") {
    embedUrl = `https://vidy.st/anime/${validId}/${episodeNumber}`;
  }

  if (embedUrl) {
    const params = new URLSearchParams();
    const safeColor =
      typeof color === "string" && /^#?[0-9a-f]{6}$/i.test(color)
        ? color.replace(/^#/, "").toUpperCase()
        : "DC2626";
    params.set("color", safeColor);
    if (progressReady) {
      params.set("progress", String(Math.floor(playbackProgress)));
    }
    if (autoplay) params.set("autoplay", "true");
    if (nextEpisode) params.set("nextEpisode", "true");
    if (episodeSelector) params.set("episodeSelector", "true");
    if (autoplayNextEpisode) params.set("autoplayNextEpisode", "true");

    const query = params.toString();
    embedUrl = `${embedUrl}?${query}`;
  }

  const handleExit = () => {
    if (document.fullscreenElement) {
      void document.exitFullscreen().catch((error: unknown) => {
        console.error("Could not exit browser fullscreen:", error);
      });
    }
    onExit?.();
  };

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
            {onExit ? (
              <button
                type="button"
                onClick={handleExit}
                aria-label="Exit full-screen player"
                className="shrink-0 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              >
                <X size={20} />
              </button>
            ) : (
              <Link
                href={
                  detailsHref ??
                  (mediaType === "anime"
                    ? `/anime/${anilistId}`
                    : mediaType === "movie"
                      ? `/movies/${tmdbId}`
                      : `/tv-shows/${tmdbId}`)
                }
                onClick={handleExit}
                aria-label="Exit full-screen player"
                className="shrink-0 rounded-full bg-white/10 p-3 text-white transition hover:bg-white/20"
              >
                <X size={20} />
              </Link>
            )}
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
        </div>
      ) : (
        <div className="mb-5">
          <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300">
            Now playing
          </p>
          <h2 className="mt-2 text-2xl font-bold text-white">{title}</h2>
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
