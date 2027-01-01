"use client";

import Image from "next/image";
import Link from "next/link";
import {
  CalendarDays,
  Clock3,
  Play,
  Star,
  Tv,
  Volume2,
  VolumeX,
} from "lucide-react";
import {
  type ReactNode,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import YouTube, {
  type YouTubePlayer,
  type YouTubeProps,
} from "react-youtube";
import StreamingPlayer from "@/components/player/StreamingPlayer";
import { usePlayerSelection } from "@/components/player/PlayerSelectionContext";

const TRAILER_MUTE_PREFERENCE_KEY = "lalawatch:hero-trailer-muted";
const YOUTUBE_ORIGINS = new Set([
  "https://www.youtube.com",
  "https://www.youtube-nocookie.com",
]);

function sendTrailerCommand(
  iframe: HTMLIFrameElement | null,
  command: string,
  args: unknown[] = [],
) {
  if (!iframe?.isConnected || !iframe.src) return;

  try {
    const origin = new URL(iframe.src).origin;
    if (!YOUTUBE_ORIGINS.has(origin)) return;

    iframe.contentWindow?.postMessage(
      JSON.stringify({ event: "command", func: command, args }),
      "*",
    );
  } catch (error) {
    console.error("Could not send hero trailer command:", error);
  }
}

export type HeroItem = {
  mediaType: "movie" | "tv";
  tabLabel?: string;
  backdropUrl?: string | null;
  detailsHref?: string;
  playHref?: string | null;
  trailerKey?: string | null;
  media: {
    id: number;
    title?: string;
    name?: string;
    overview?: string | null;
    backdrop_path?: string | null;
    vote_average?: number;
    release_date?: string | null;
    first_air_date?: string | null;
    runtime?: number | null;
    episode_run_time?: number[];
    number_of_seasons?: number;
    genres?: { id?: number; name: string }[];
  };
};

type HeroBannerProps = {
  items: HeroItem[];
  detailPage?: boolean;
  topLeftContent?: ReactNode;
};

export default function HeroBanner({
  items,
  detailPage = false,
  topLeftContent,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [playerOpen, setPlayerOpen] = useState(false);
  const [playerProgress, setPlayerProgress] = useState(0);
  const playerSelection = usePlayerSelection();
  const [isHovered, setIsHovered] = useState(false);
  const [trailerMuted, setTrailerMuted] = useState(true);
  const [mutePreferenceLoaded, setMutePreferenceLoaded] = useState(false);
  const [continueReadyFor, setContinueReadyFor] = useState<string | null>(null);
  const trailerPlayerRef = useRef<YouTubePlayer | null>(null);
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const [trailerPreview, setTrailerPreview] = useState<{
    itemKey: string;
    key: string;
  } | null>(null);
  const [trailerLoadedFor, setTrailerLoadedFor] = useState<string | null>(null);
  const activeItem = items[activeIndex] ?? items[0];
  const activeItemKey = activeItem
    ? `${activeItem.mediaType}:${activeItem.media.id}`
    : null;
  const trailerSessionRef = useRef(0);
  const [mountedTrailerKey, setMountedTrailerKey] = useState<string | null>(
    null,
  );
  const trailerKey = isHovered
    ? activeItem?.trailerKey !== undefined
      ? activeItem.trailerKey
      : trailerPreview?.itemKey === activeItemKey
        ? trailerPreview.key
        : null
    : null;
  const trailerLoaded = trailerLoadedFor === activeItemKey;
  const continueReady = continueReadyFor === activeItemKey;
  const trailerOptions = useMemo<YouTubeProps["opts"]>(
    () => ({
      width: "100%",
      height: "100%",
      playerVars: {
        autoplay: 1,
        controls: 0,
        disablekb: 1,
        fs: 0,
        iv_load_policy: 3,
        mute: 1,
        modestbranding: 1,
        playsinline: 1,
        rel: 0,
      },
    }),
    [],
  );

  useEffect(() => {
    let active = true;
    let savedPreference: string | null = null;

    try {
      savedPreference = window.localStorage.getItem(
        TRAILER_MUTE_PREFERENCE_KEY,
      );
    } catch (error) {
      console.error("Could not read trailer mute preference:", error);
    }

    queueMicrotask(() => {
      if (!active) return;
      if (savedPreference === "true" || savedPreference === "false") {
        setTrailerMuted(savedPreference === "true");
      }
      setMutePreferenceLoaded(true);
    });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!mutePreferenceLoaded) return;

    try {
      window.localStorage.setItem(
        TRAILER_MUTE_PREFERENCE_KEY,
        String(trailerMuted),
      );
    } catch (error) {
      console.error("Could not save trailer mute preference:", error);
    }
  }, [mutePreferenceLoaded, trailerMuted]);

  useEffect(() => {
    const iframe =
      heroSectionRef.current?.querySelector<HTMLIFrameElement>("iframe") ??
      null;
    if (
      !trailerKey ||
      !trailerLoaded ||
      !iframe?.isConnected
    ) {
      return;
    }

    sendTrailerCommand(iframe, trailerMuted ? "mute" : "unMute");
  }, [trailerKey, trailerLoaded, trailerMuted]);

  useEffect(() => {
    if (detailPage || isHovered || playerOpen || items.length <= 1) return;

    const interval = window.setInterval(() => {
      setActiveIndex((current) => (current + 1) % items.length);
    }, 8000);

    return () => window.clearInterval(interval);
  }, [detailPage, isHovered, items.length, playerOpen]);

  useEffect(() => {
    if (
      !isHovered ||
      !activeItem ||
      activeItem.trailerKey !== undefined
    ) {
      return;
    }

    const controller = new AbortController();
    let active = true;

    const continueTimer = window.setTimeout(() => {
      setContinueReadyFor(
        `${activeItem.mediaType}:${activeItem.media.id}`,
      );
    }, 15_000);

    async function loadTrailer() {
      try {
        const response = await fetch(
          `/api/search/video/${activeItem.mediaType}/${activeItem.media.id}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Trailer request failed: ${response.status}`);
        }

        const data: { trailer?: unknown } = await response.json();
        if (active && typeof data.trailer === "string") {
          setMountedTrailerKey(data.trailer);
          setTrailerPreview({
            itemKey: `${activeItem.mediaType}:${activeItem.media.id}`,
            key: data.trailer,
          });
        }
      } catch (error) {
        if (active && !controller.signal.aborted) {
          console.error("Could not load hero trailer:", error);
        }
      }
    }

    void loadTrailer();

    return () => {
      active = false;
      controller.abort();
      window.clearTimeout(continueTimer);
    };
  }, [activeItem, isHovered]);

  if (!activeItem) {
    return (
      <section className="flex min-h-[calc(100svh-4rem)] items-center justify-center bg-zinc-950 px-6 text-center text-zinc-300">
        Featured titles are currently unavailable.
      </section>
    );
  }

  const { media, mediaType } = activeItem;
  const title = media.title || media.name || "Untitled";
  const year =
    (mediaType === "movie" ? media.release_date : media.first_air_date)?.slice(
      0,
      4,
    );
  const runtime =
    mediaType === "movie" ? media.runtime : media.episode_run_time?.[0];
  const detailsHref =
    activeItem.detailsHref ??
    (mediaType === "movie" ? `/movies/${media.id}` : `/tv-shows/${media.id}`);
  const playHref =
    activeItem.playHref === undefined
      ? `/watch/${mediaType}/${media.id}?fullscreen=1&autoplay=true${mediaType === "tv" ? "&nextEpisode=true&autoplayNextEpisode=true" : ""}`
      : activeItem.playHref;
  const backdropUrl =
    activeItem.backdropUrl ??
    (media.backdrop_path
      ? `https://image.tmdb.org/t/p/original${media.backdrop_path}`
      : null);
  const startPlayback = () => {
    trailerSessionRef.current += 1;
    setIsHovered(false);
    setTrailerPreview(null);
    setTrailerLoadedFor(null);
    setMountedTrailerKey(null);

    let savedProgress = 0;
    try {
      const progressKey =
        `lalawatch:progress:${mediaType}:${media.id}:` +
        "1:1";
      const progress = Number(window.localStorage.getItem(progressKey));
      savedProgress =
        Number.isFinite(progress) && progress > 0 ? progress : 0;
    } catch (error) {
      console.error("Could not read saved playback progress:", error);
    }

    setPlayerProgress(savedProgress);
    setPlayerOpen(true);
  };
  const trailerSession = trailerSessionRef.current;
  const handleTrailerReady: YouTubeProps["onReady"] = ({ target }) => {
    const iframe =
      heroSectionRef.current?.querySelector<HTMLIFrameElement>("iframe") ??
      null;
    if (!iframe?.isConnected || trailerSessionRef.current !== trailerSession) {
      return;
    }

    trailerPlayerRef.current = target;
    sendTrailerCommand(iframe, trailerMuted ? "mute" : "unMute");
    sendTrailerCommand(iframe, "playVideo");
    setTrailerLoadedFor(`${mediaType}:${media.id}`);
  };
  const handleTrailerEnd: YouTubeProps["onEnd"] = ({ target }) => {
    const iframe =
      heroSectionRef.current?.querySelector<HTMLIFrameElement>("iframe") ??
      null;
    if (
      trailerPlayerRef.current !== target ||
      !iframe?.isConnected ||
      trailerSessionRef.current !== trailerSession
    ) {
      return;
    }

    sendTrailerCommand(iframe, "seekTo", [0, true]);
    sendTrailerCommand(iframe, "playVideo");
  };

  return (
    <>
      <section
        ref={heroSectionRef}
        className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-zinc-950 text-white"
        onMouseEnter={() => {
          trailerSessionRef.current += 1;
          setIsHovered(true);
          if (activeItem.trailerKey) {
            setMountedTrailerKey(activeItem.trailerKey);
          }
          setContinueReadyFor(null);
          setTrailerPreview(null);
          setTrailerLoadedFor(null);
        }}
        onMouseLeave={() => {
          trailerSessionRef.current += 1;
          setIsHovered(false);
          const iframe =
            heroSectionRef.current?.querySelector<HTMLIFrameElement>(
              "iframe",
            ) ?? null;
          sendTrailerCommand(iframe, "pauseVideo");
          setContinueReadyFor(null);
          setTrailerPreview(null);
          setTrailerLoadedFor(null);
          setMountedTrailerKey(null);
        }}
      >
        {backdropUrl ? (
          <div
            key={backdropUrl}
            className={`absolute inset-0 animate-hero-image transition-opacity duration-500 ${
              trailerLoaded ? "opacity-0" : "opacity-100"
            }`}
          >
            <Image
              src={backdropUrl}
              alt=""
              fill
              priority
              sizes="100vw"
              className="object-cover object-center"
            />
          </div>
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-zinc-800 via-zinc-950 to-black" />
        )}

        {trailerKey && mountedTrailerKey === trailerKey && (
          <YouTube
            videoId={mountedTrailerKey}
            title={`${title} trailer preview`}
            className="hero-trailer-frame pointer-events-none"
            iframeClassName="absolute inset-0 h-full w-full"
            opts={trailerOptions}
            onReady={handleTrailerReady}
            onEnd={handleTrailerEnd}
          />
        )}

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/35" />

        {topLeftContent && (
          <div className="absolute left-5 top-5 z-20 sm:left-8 md:left-12 md:top-8">
            {topLeftContent}
          </div>
        )}

        <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1600px] items-end px-5 pb-16 pt-28 sm:px-8 md:px-12 md:pb-24">
          <div
            key={`${mediaType}-${media.id}`}
            className="max-w-4xl animate-hero-content"
          >
            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-primary sm:text-sm">
              <span className="h-px w-8 bg-primary" />
              {activeItem.tabLabel
                ? `Featured ${activeItem.tabLabel}`
                : `Featured ${mediaType === "movie" ? "Movie" : "Series"}`}
            </div>

            <h1 className="max-w-4xl font-cinematic text-4xl font-bold leading-[1.05] tracking-normal sm:text-5xl md:text-6xl">
              {title}
            </h1>

            <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-zinc-200 sm:text-base">
              {typeof media.vote_average === "number" &&
                media.vote_average > 0 && (
                  <span className="inline-flex items-center gap-1.5 font-semibold text-amber-300">
                    <Star size={16} fill="currentColor" />
                    {media.vote_average.toFixed(1)}
                  </span>
                )}
              {year && (
                <span className="inline-flex items-center gap-1.5">
                  <CalendarDays size={16} className="text-zinc-400" />
                  {year}
                </span>
              )}
              {mediaType === "tv" && media.number_of_seasons ? (
                <span className="inline-flex items-center gap-1.5">
                  <Tv size={16} className="text-zinc-400" />
                  {media.number_of_seasons}{" "}
                  {media.number_of_seasons === 1 ? "season" : "seasons"}
                </span>
              ) : null}
              {runtime ? (
                <span className="inline-flex items-center gap-1.5">
                  <Clock3 size={16} className="text-zinc-400" />
                  {runtime} min{mediaType === "tv" ? " / episode" : ""}
                </span>
              ) : null}
              {media.genres?.slice(0, 3).map((genre) => (
                <span
                  key={genre.id ?? genre.name}
                  className="rounded-full border border-white/20 px-2.5 py-1 text-xs text-zinc-200"
                >
                  {genre.name}
                </span>
              ))}
            </div>

            <p className="mt-6 line-clamp-4 max-w-2xl text-base leading-7 text-zinc-200 sm:text-lg sm:leading-8">
              {media.overview || "Discover more about this title."}
            </p>

            <div className="mt-8 flex flex-wrap gap-3">
              {playHref && (
                activeItem.playHref === undefined ? (
                  <button
                    type="button"
                    onClick={startPlayback}
                    className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-lg shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:opacity-90 ${
                      continueReady ? "animate-hero-watch-cta" : ""
                    }`}
                  >
                    <Play size={18} fill="currentColor" />
                    {continueReady ? "Continue watching" : "Play now"}
                  </button>
                ) : (
                  <Link
                    href={playHref}
                    className={`inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-lg shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:opacity-90 ${
                      continueReady ? "animate-hero-watch-cta" : ""
                    }`}
                  >
                    <Play size={18} fill="currentColor" />
                    {continueReady ? "Continue watching" : "Play now"}
                  </Link>
                )
              )}

              <Link
                href={detailPage ? "#cast" : detailsHref}
                className="inline-flex min-h-12 items-center justify-center rounded-full border border-white/30 bg-white/10 px-6 py-3 font-semibold text-white backdrop-blur-sm transition hover:border-white/60 hover:bg-white/20"
              >
                {detailPage ? "Explore cast" : "More info"}
              </Link>
            </div>
          </div>
        </div>

        {trailerKey && trailerLoaded && (
          <button
            type="button"
            onClick={() => {
              const nextMuted = !trailerMuted;
              setTrailerMuted(nextMuted);
              const iframe =
                heroSectionRef.current?.querySelector<HTMLIFrameElement>(
                  "iframe",
                ) ?? null;
              sendTrailerCommand(iframe, nextMuted ? "mute" : "unMute");
            }}
            aria-label={trailerMuted ? "Unmute trailer" : "Mute trailer"}
            aria-pressed={trailerMuted}
            className="absolute bottom-6 right-6 z-20 grid size-11 place-items-center rounded-full border border-white/25 bg-black/65 text-white shadow-lg backdrop-blur transition hover:scale-105 hover:bg-black/85 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
          >
            {trailerMuted ? <VolumeX size={20} /> : <Volume2 size={20} />}
          </button>
        )}

      </section>

      {playerOpen && (
        <StreamingPlayer
          mediaType={mediaType}
          tmdbId={media.id}
          title={title}
          backdropUrl={backdropUrl}
          fullscreen
          detailsHref={detailsHref}
          progress={playerProgress}
          autoplay
          nextEpisode={mediaType === "tv"}
          autoplayNextEpisode={mediaType === "tv"}
          provider={playerSelection?.provider ?? "vidarium"}
          onExit={() => setPlayerOpen(false)}
        />
      )}
    </>
  );
}
