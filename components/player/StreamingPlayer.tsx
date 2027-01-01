"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { X } from "lucide-react";
import type { TMDBTVSeason } from "@/lib/tmdb";
import {
  removeContinueWatchingEntry,
  saveContinueWatchingEntry,
} from "@/lib/continue-watching";
import {
  STREAMING_PLAYERS,
  type StreamingPlayerId,
} from "@/lib/streaming-players";
import PlayerSelector from "@/components/player/PlayerSelector";

const VIDARIUM_ORIGIN = "https://vidarium.st";
const VIDY_ORIGIN = "https://vidy.st";
const VIDY_ORIGINS = new Set([VIDY_ORIGIN, "https://www.vidy.st"]);
const CINEZO_ORIGIN = "https://player.cinezo.live";
const VUMETO_ORIGIN = "https://player.vumeto.live";
const VIDEASY_ORIGIN = "https://player.videasy.org";
const CINEZO_OPTIONS =
  "autoplay=false&poster=true&chromecast=true&servericon=true&setting=true&pip=true&font=Roboto&fontcolor=6f63ff&fontsize=20&opacity=0.5&hidenextbutton=true&hideposter=true&hidechromecast=true&hideepisodelist=true&hideservericon=true&hideprimarycolor=true&hidesecondarycolor=true&hideiconcolor=true&hideprogresscontrol=true&hideiconset=true&hideautonext=true&hideautoplay=true&primarycolor=e8b86d&secondarycolor=0a0a12&iconcolor=ffffff";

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
  provider?: StreamingPlayerId;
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
  provider = "vidarium",
  onExit,
}: StreamingPlayerProps) {
  const [selectedProvider, setSelectedProvider] =
    useState<StreamingPlayerId>(provider);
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
  const [seasonNumber, setSeasonNumber] = useState(startingSeason);
  const [episodeNumber, setEpisodeNumber] = useState(startingEpisode);
  const [playbackProgress, setPlaybackProgress] = useState(progress ?? 0);
  const [parentOrigin, setParentOrigin] = useState<string | null>(null);
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const lastContinueWatchingCheckpoint = useRef({ key: "", checkpoint: -1 });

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
  const vidariumProgressKey = `at-${mediaType}-${mediaId}`;
  const [loadedProgressKey, setLoadedProgressKey] = useState<string | null>(
    progress !== undefined ? progressKey : null,
  );
  const progressReady = loadedProgressKey === progressKey;

  useEffect(() => {
    let active = true;
    queueMicrotask(() => {
      if (active) setParentOrigin(window.location.origin);
    });
    return () => {
      active = false;
    };
  }, []);

  function changeProvider(value: string) {
    const nextProvider = STREAMING_PLAYERS.find(
      (streamingPlayer) =>
        streamingPlayer.id === value &&
        streamingPlayer.mediaTypes.some(
          (supportedType) => supportedType === mediaType,
        ),
    )?.id;
    if (!nextProvider) return;

    try {
      const savedPlayback = window.localStorage.getItem(progressKey);
      if (savedPlayback !== null) {
        const savedProgress = Number(savedPlayback);
        if (Number.isFinite(savedProgress) && savedProgress >= 0) {
          setPlaybackProgress(savedProgress);
        }
      }
    } catch (error) {
      console.error("Could not read saved playback progress:", error);
    }

    setSelectedProvider(nextProvider);
  }

  useEffect(() => {
    let active = true;
    let nextProgress = progress ?? 0;

    if (progress === undefined) {
      try {
        const savedProgress = Number(window.localStorage.getItem(progressKey));
        const vidariumProgress = Number(
          window.localStorage.getItem(vidariumProgressKey),
        );
        nextProgress =
          Number.isFinite(savedProgress) && savedProgress > 0
            ? savedProgress
            : Number.isFinite(vidariumProgress) && vidariumProgress > 0
              ? vidariumProgress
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
  }, [progress, progressKey, vidariumProgressKey]);

  useEffect(() => {
    function handlePlayerMessage(event: MessageEvent<unknown>) {
      if (event.source !== iframeRef.current?.contentWindow) {
        return;
      }

      let payload: {
        type?: unknown;
        event?: unknown;
        id?: unknown;
        kind?: unknown;
        season?: unknown;
        episode?: unknown;
        time?: unknown;
        currentTime?: unknown;
        duration?: unknown;
      };
      if (selectedProvider === "vidarium") {
        if (
          event.origin !== VIDARIUM_ORIGIN ||
          !event.data ||
          typeof event.data !== "object"
        ) {
          return;
        }
        payload = event.data as typeof payload;
      } else if (selectedProvider === "vidy") {
        if (
          !VIDY_ORIGINS.has(event.origin) ||
          typeof event.data !== "string"
        ) {
          return;
        }
        let vidyMessage: typeof payload;
        try {
          vidyMessage = JSON.parse(event.data) as typeof payload;
        } catch {
          return;
        }
        if (
          !vidyMessage ||
          (vidyMessage.type !== undefined &&
            vidyMessage.type !== "PLAYER_EVENT")
        ) {
          return;
        }
        payload = {
          ...vidyMessage,
          time: vidyMessage.currentTime,
        };
      } else if (selectedProvider === "vumeto") {
        if (
          event.origin !== VUMETO_ORIGIN ||
          !event.data ||
          typeof event.data !== "object"
        ) {
          return;
        }

        const message = event.data as {
          type?: unknown;
          event?: unknown;
          name?: unknown;
          data?: unknown;
          payload?: unknown;
          id?: unknown;
          season?: unknown;
          episode?: unknown;
          currentTime?: unknown;
          duration?: unknown;
          completed?: unknown;
        };
        const eventName =
          message.event ??
          message.name ??
          (typeof message.type === "string" &&
          message.type.startsWith("gaia:")
            ? message.type
            : undefined);
        const details =
          message.data && typeof message.data === "object"
            ? (message.data as typeof message)
            : message.payload && typeof message.payload === "object"
              ? (message.payload as typeof message)
              : message;
        if (
          (eventName !== "gaia:playback-progress" &&
            eventName !== "gaia:embed-episode-change") ||
          details.id !== String(mediaId) &&
            details.id !== mediaId
        ) {
          return;
        }

        const eventSeason =
          Number.isSafeInteger(details.season) && Number(details.season) >= 0
            ? Number(details.season)
            : seasonNumber;
        const eventEpisode =
          Number.isSafeInteger(details.episode) && Number(details.episode) > 0
            ? Number(details.episode)
            : episodeNumber;
        if (eventName === "gaia:embed-episode-change") {
          if (mediaType !== "tv" && mediaType !== "anime") return;
          if (details.type !== mediaType) return;
          if (
            mediaType === "tv" &&
            !seasons.some(
              (season) =>
                season.season_number === eventSeason &&
                eventEpisode <= season.episode_count,
            )
          ) {
            return;
          }
          setSeasonNumber(eventSeason);
          setEpisodeNumber(eventEpisode);
          const nextUrl = new URL(window.location.href);
          if (mediaType === "tv") {
            nextUrl.searchParams.set("season", String(eventSeason));
          }
          nextUrl.searchParams.set("episode", String(eventEpisode));
          window.history.replaceState(
            window.history.state,
            "",
            `${nextUrl.pathname}${nextUrl.search}${nextUrl.hash}`,
          );
          return;
        }

        if (details.type !== mediaType) return;
        if (details.completed === true) {
          removeContinueWatchingEntry({
            mediaType,
            mediaId,
            ...(mediaType === "tv"
              ? { seasonNumber: eventSeason, episodeNumber: eventEpisode }
              : {}),
            ...(mediaType === "anime" ? { episodeNumber: eventEpisode } : {}),
          });
          const eventProgressKey =
            `lalawatch:progress:${mediaType}:${mediaId}:` +
            `${eventSeason}:${eventEpisode}`;
          try {
            window.localStorage.removeItem(eventProgressKey);
          } catch (error) {
            console.error("Could not clear completed playback progress:", error);
          }
          return;
        }

        if (
          typeof details.currentTime !== "number" ||
          !Number.isFinite(details.currentTime) ||
          details.currentTime < 0
        ) {
          return;
        }
        const eventProgressKey =
          `lalawatch:progress:${mediaType}:${mediaId}:` +
          `${eventSeason}:${eventEpisode}`;
        const duration =
          typeof details.duration === "number" &&
          Number.isFinite(details.duration) &&
          details.duration > 0
            ? details.duration
            : undefined;
        try {
          window.localStorage.setItem(
            eventProgressKey,
            String(details.currentTime),
          );
        } catch (error) {
          console.error("Could not save playback progress:", error);
        }

        const checkpoint = Math.floor(details.currentTime / 10);
        if (lastContinueWatchingCheckpoint.current.key !== eventProgressKey) {
          lastContinueWatchingCheckpoint.current = {
            key: eventProgressKey,
            checkpoint: -1,
          };
        }
        if (
          details.currentTime >= 1 &&
          checkpoint > lastContinueWatchingCheckpoint.current.checkpoint
        ) {
          lastContinueWatchingCheckpoint.current.checkpoint = checkpoint;
          saveContinueWatchingEntry({
            mediaType,
            mediaId,
            title,
            backdropUrl,
            ...(mediaType === "tv"
              ? { seasonNumber: eventSeason, episodeNumber: eventEpisode }
              : {}),
            ...(mediaType === "anime" ? { episodeNumber: eventEpisode } : {}),
            currentTime: details.currentTime,
            duration,
            updatedAt: Date.now(),
          });
        }
        return;
      } else {
        return;
      }

      if (
        selectedProvider === "vidarium" &&
        (payload.type !== "vidarium" ||
          payload.id !== mediaId ||
          payload.kind !== mediaType)
      ) {
        return;
      }

      const eventSeason =
        mediaType === "tv" &&
        Number.isSafeInteger(payload.season) &&
        Number(payload.season) > 0
          ? Number(payload.season)
          : seasonNumber;
      const eventEpisode =
        (mediaType === "tv" || mediaType === "anime") &&
        Number.isSafeInteger(payload.episode) &&
        Number(payload.episode) > 0
          ? Number(payload.episode)
          : episodeNumber;
      if (payload.event === "ended") {
        removeContinueWatchingEntry({
          mediaType,
          mediaId,
          ...(mediaType === "tv"
            ? { seasonNumber: eventSeason, episodeNumber: eventEpisode }
            : {}),
          ...(mediaType === "anime" ? { episodeNumber: eventEpisode } : {}),
        });
        const eventProgressKey =
          `lalawatch:progress:${mediaType}:${mediaId}:` +
          `${eventSeason}:${eventEpisode}`;
        try {
          window.localStorage.removeItem(eventProgressKey);
          window.localStorage.removeItem(vidariumProgressKey);
        } catch (error) {
          console.error("Could not clear completed playback progress:", error);
        }
        return;
      }

      if (
        !["time", "play", "pause", "seeked", "timeupdate"].includes(
          String(payload.event),
        ) ||
        typeof payload.time !== "number" ||
        !Number.isFinite(payload.time) ||
        payload.time < 0
      ) {
        return;
      }

      const currentTime = payload.time;
      const duration =
        typeof payload.duration === "number" &&
        Number.isFinite(payload.duration) &&
        payload.duration > 0
          ? payload.duration
          : undefined;
      const eventProgressKey =
        `lalawatch:progress:${mediaType}:${mediaId}:` +
        `${eventSeason}:${eventEpisode}`;

      try {
        window.localStorage.setItem(eventProgressKey, String(currentTime));
        window.localStorage.setItem(vidariumProgressKey, String(currentTime));
      } catch (error) {
        console.error("Could not save playback progress:", error);
      }

      const checkpoint = Math.floor(currentTime / 10);
      if (lastContinueWatchingCheckpoint.current.key !== eventProgressKey) {
        lastContinueWatchingCheckpoint.current = {
          key: eventProgressKey,
          checkpoint: -1,
        };
      }
      if (
        currentTime >= 1 &&
        checkpoint > lastContinueWatchingCheckpoint.current.checkpoint
      ) {
        lastContinueWatchingCheckpoint.current.checkpoint = checkpoint;
        saveContinueWatchingEntry({
          mediaType,
          mediaId,
          title,
          backdropUrl,
          ...(mediaType === "tv"
            ? { seasonNumber: eventSeason, episodeNumber: eventEpisode }
            : {}),
          ...(mediaType === "anime" ? { episodeNumber: eventEpisode } : {}),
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
    vidariumProgressKey,
    selectedProvider,
    seasons,
  ]);

  let embedUrl: string | null = null;
  if (validId && selectedProvider === "vumeto" && parentOrigin) {
    const mediaPath =
      mediaType === "movie"
        ? `movie/${validId}`
        : mediaType === "tv"
          ? `tv/${validId}/${seasonNumber}/${episodeNumber}`
          : `anime/anilist/${validId}/${episodeNumber}`;
    const vumetoParams = new URLSearchParams({
      autoplay: autoplay ? "1" : "0",
      muted: "0",
      autonext: autoplayNextEpisode ? "1" : "0",
      parentOrigin,
    });
    if (
      progressReady &&
      playbackProgress > 5 &&
      (mediaType === "movie" || mediaType === "tv")
    ) {
      vumetoParams.set("start", String(Math.floor(playbackProgress)));
    }
    if (mediaType === "anime") vumetoParams.set("dub", "sub");
    embedUrl = `${VUMETO_ORIGIN}/embed/${mediaPath}?${vumetoParams.toString()}`;
  } else if (
    validId &&
    selectedProvider === "videasy" &&
    (mediaType === "movie" || mediaType === "tv")
  ) {
    const videasyParams = new URLSearchParams();
    if (typeof color === "string" && /^#?[0-9a-f]{6}$/i.test(color)) {
      videasyParams.set("color", color.replace(/^#/, "").toUpperCase());
    }
    if (progressReady && playbackProgress > 0) {
      videasyParams.set("progress", String(Math.floor(playbackProgress)));
    }
    if (mediaType === "tv") {
      if (nextEpisode) videasyParams.set("nextEpisode", "true");
      if (episodeSelector) videasyParams.set("episodeSelector", "true");
      if (autoplayNextEpisode) {
        videasyParams.set("autoplayNextEpisode", "true");
      }
    }
    const mediaPath =
      mediaType === "movie"
        ? `movie/${validId}`
        : `tv/${validId}/${seasonNumber}/${episodeNumber}`;
    embedUrl = `${VIDEASY_ORIGIN}/${mediaPath}`;
    if (videasyParams.size > 0) {
      embedUrl += `?${videasyParams.toString()}`;
    }
  } else if (validId && selectedProvider === "cinezo") {
    const mediaPath =
      mediaType === "movie"
        ? `movie/${validId}`
        : mediaType === "tv"
          ? `tv/${validId}/${seasonNumber}/${episodeNumber}`
          : `anime/${validId}/${episodeNumber}`;
    const cinezoParams = new URLSearchParams(CINEZO_OPTIONS);
    if (mediaType === "anime") cinezoParams.set("dub", "true");
    embedUrl = `${CINEZO_ORIGIN}/embed/${mediaPath}?${cinezoParams.toString()}`;
  } else if (validId && mediaType === "movie") {
    const playerOrigin =
      selectedProvider === "vidy" ? VIDY_ORIGIN : VIDARIUM_ORIGIN;
    embedUrl =
      selectedProvider === "vidy"
        ? `${playerOrigin}/movie/${validId}`
        : `${playerOrigin}/embed/movie/${validId}`;
  } else if (
    validId &&
    mediaType === "tv" &&
    (!selectedSeason || episodeNumber <= episodeCount)
  ) {
    const playerOrigin =
      selectedProvider === "vidy" ? VIDY_ORIGIN : VIDARIUM_ORIGIN;
    embedUrl =
      selectedProvider === "vidy"
        ? `${playerOrigin}/tv/${validId}/${seasonNumber}/${episodeNumber}`
        : `${playerOrigin}/embed/tv/${validId}/${seasonNumber}/${episodeNumber}`;
  } else if (validId && mediaType === "anime") {
    const playerOrigin =
      selectedProvider === "vidy" ? VIDY_ORIGIN : VIDARIUM_ORIGIN;
    embedUrl =
      selectedProvider === "vidy"
        ? `${playerOrigin}/anime/${validId}/${episodeNumber}`
        : `${playerOrigin}/embed/anime/${validId}/${episodeNumber}`;
  }

  if (embedUrl) {
    const params = new URLSearchParams();
    const safeColor =
      typeof color === "string" && /^#?[0-9a-f]{6}$/i.test(color)
        ? color.replace(/^#/, "").toLowerCase()
        : "DC2626";
    if (selectedProvider !== "cinezo" && selectedProvider !== "videasy") {
      params.set(
        "color",
        selectedProvider === "vidy" ? safeColor.toUpperCase() : safeColor,
      );
      if (progressReady && playbackProgress > 0) {
        params.set(
          selectedProvider === "vidy" ? "progress" : "t",
          String(Math.floor(playbackProgress)),
        );
      }
      if (selectedProvider === "vidy") {
        if (autoplay) params.set("autoplay", "true");
        if (nextEpisode) params.set("nextEpisode", "true");
        if (episodeSelector) params.set("episodeSelector", "true");
        if (autoplayNextEpisode) {
          params.set("autoplayNextEpisode", "true");
        }
      } else {
        if (!autoplay) params.set("autoplay", "0");
        params.set("autonext", autoplayNextEpisode ? "1" : "0");
        params.set("episodes", episodeSelector || nextEpisode ? "1" : "0");
      }
      embedUrl = `${embedUrl}?${params.toString()}`;
    }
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
          <PlayerSelector
            value={selectedProvider}
            onChange={changeProvider}
            mediaType={mediaType}
            variant="dark"
          />
        </div>
      ) : (
        <div className="mb-5 flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm font-semibold uppercase tracking-[0.2em] text-red-300">
              Now playing
            </p>
            <h2 className="mt-2 text-2xl font-bold text-white">{title}</h2>
          </div>
          <PlayerSelector
            value={selectedProvider}
            onChange={changeProvider}
            mediaType={mediaType}
            variant="dark"
          />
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
              allow={
                selectedProvider === "vidy"
                  ? "autoplay; fullscreen *; encrypted-media; picture-in-picture; clipboard-write"
                  : "autoplay; fullscreen; encrypted-media; picture-in-picture; clipboard-write"
              }
              allowFullScreen
              loading="lazy"
              referrerPolicy={
                selectedProvider === "vumeto"
                  ? "strict-origin-when-cross-origin"
                  : "origin"
              }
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
            : selectedProvider === "vumeto" && !parentOrigin
              ? "Preparing player..."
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
