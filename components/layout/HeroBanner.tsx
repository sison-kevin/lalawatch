"use client";

import Image from "next/image";
import Link from "next/link";
import { CalendarDays, Clock3, Play, Star, Tv } from "lucide-react";
import { useState } from "react";

export type HeroItem = {
  mediaType: "movie" | "tv";
  tabLabel?: string;
  backdropUrl?: string | null;
  detailsHref?: string;
  playHref?: string | null;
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
};

export default function HeroBanner({
  items,
  detailPage = false,
}: HeroBannerProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const activeItem = items[activeIndex] ?? items[0];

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

  return (
    <>
      <section className="relative isolate min-h-[calc(100svh-4rem)] overflow-hidden bg-zinc-950 text-white">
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

        <div className="absolute inset-0 bg-gradient-to-r from-black via-black/75 to-black/10" />
        <div className="absolute inset-0 bg-gradient-to-t from-black via-black/20 to-black/35" />

        <div className="relative mx-auto flex min-h-[calc(100svh-4rem)] w-full max-w-[1600px] items-end px-5 pb-16 pt-28 sm:px-8 md:px-12 md:pb-24">
          <div className="max-w-3xl">
            {items.length > 1 && (
              <div
                className="mb-7 inline-flex gap-1 rounded-full border border-white/15 bg-black/35 p-1 backdrop-blur-md"
                aria-label="Choose featured content"
              >
                {items.map((item, index) => (
                  <button
                    key={`${item.tabLabel ?? item.mediaType}-${item.media.id}`}
                    type="button"
                    onClick={() => setActiveIndex(index)}
                    aria-pressed={activeIndex === index}
                    className={`rounded-full px-4 py-2 text-sm font-medium transition ${
                      activeIndex === index
                        ? "bg-white text-zinc-950"
                        : "text-white/75 hover:text-white"
                    }`}
                  >
                    {item.tabLabel ??
                      (item.mediaType === "movie" ? "Movies" : "TV Shows")}
                  </button>
                ))}
              </div>
            )}

            <div className="mb-4 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.24em] text-primary sm:text-sm">
              <span className="h-px w-8 bg-primary" />
              {activeItem.tabLabel
                ? `Featured ${activeItem.tabLabel}`
                : `Featured ${mediaType === "movie" ? "Movie" : "Series"}`}
            </div>

            <h1 className="max-w-3xl text-4xl font-black leading-[1.05] tracking-tight sm:text-5xl md:text-6xl lg:text-7xl">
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
                <Link
                  href={playHref}
                  className="inline-flex min-h-12 items-center justify-center gap-2 rounded-full bg-primary px-6 py-3 font-bold text-primary-foreground shadow-lg shadow-black/15 transition duration-200 hover:-translate-y-0.5 hover:opacity-90"
                >
                  <Play size={18} fill="currentColor" />
                  Play now
                </Link>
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
      </section>
    </>
  );
}
