"use client";

import Link from "next/link";
import { Play } from "lucide-react";
import { useEffect, useState } from "react";
import MovieRowScroller from "@/components/movie/MovieRowScroller";
import {
  CONTINUE_WATCHING_EVENT,
  getContinueWatchingEntries,
  type ContinueWatchingEntry,
} from "@/lib/continue-watching";

function formatTime(seconds: number) {
  const totalMinutes = Math.floor(seconds / 60);
  const hours = Math.floor(totalMinutes / 60);
  const minutes = totalMinutes % 60;

  return hours > 0 ? `${hours}h ${minutes}m` : `${totalMinutes}m`;
}

function getResumeHref(entry: ContinueWatchingEntry) {
  const params = new URLSearchParams({
    progress: String(Math.floor(entry.currentTime)),
    fullscreen: "1",
    autoplay: "true",
  });

  if (entry.mediaType === "tv") {
    params.set("season", String(entry.seasonNumber ?? 1));
    params.set("episode", String(entry.episodeNumber ?? 1));
    params.set("nextEpisode", "true");
    params.set("autoplayNextEpisode", "true");
  } else if (entry.mediaType === "anime" && entry.episodeNumber) {
    params.set("episode", String(entry.episodeNumber));
  }

  return `/watch/${entry.mediaType}/${entry.mediaId}?${params.toString()}`;
}

export default function ContinueWatching() {
  const [entries, setEntries] = useState<ContinueWatchingEntry[]>([]);

  useEffect(() => {
    const updateEntries = () => setEntries(getContinueWatchingEntries());

    updateEntries();
    window.addEventListener(CONTINUE_WATCHING_EVENT, updateEntries);
    window.addEventListener("storage", updateEntries);
    return () => {
      window.removeEventListener(CONTINUE_WATCHING_EVENT, updateEntries);
      window.removeEventListener("storage", updateEntries);
    };
  }, []);

  return (
    <section className="mb-12 animate-rise-in">
      <div className="mb-5 flex items-center justify-between gap-4">
        <h2 className="flex items-center gap-3 text-xl font-extrabold tracking-tight text-foreground sm:text-2xl">
          <span className="h-6 w-1.5 rounded-full bg-primary" />
          Continue Watching
        </h2>
      </div>

      {entries.length === 0 ? (
        <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
          Your progress will appear here after you start watching.
        </p>
      ) : (
        <MovieRowScroller>
          {entries.map((entry) => {
            const episodeLabel =
              entry.mediaType === "tv"
                ? `Season ${entry.seasonNumber ?? 1} · Episode ${entry.episodeNumber ?? 1}`
                : entry.mediaType === "anime" && entry.episodeNumber
                  ? `Episode ${entry.episodeNumber}`
                  : entry.mediaType === "movie"
                    ? "Movie"
                    : "Series";
            const progressPercent = entry.duration
              ? Math.min(100, (entry.currentTime / entry.duration) * 100)
              : 0;

            return (
              <Link
                key={`${entry.mediaType}-${entry.mediaId}-${entry.seasonNumber ?? 0}-${entry.episodeNumber ?? 0}`}
                href={getResumeHref(entry)}
                className="group/continue min-w-[260px] max-w-[400px] snap-start transition duration-300 ease-out hover:z-20 hover:-translate-y-1 focus-visible:z-20 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:min-w-[320px]"
              >
                <div
                  className="relative aspect-video overflow-hidden rounded-[1.35rem] border border-border bg-secondary shadow-[0_12px_30px_-22px_rgba(20,30,25,0.25)] transition duration-300 group-hover/continue:border-primary/40 group-hover/continue:shadow-[0_20px_40px_-24px_rgba(20,30,25,0.4)]"
                >
                  {entry.backdropUrl && (
                    <div
                      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover/continue:scale-105"
                      style={{
                        backgroundImage: `url("${entry.backdropUrl}")`,
                      }}
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/15 to-black/10 transition-colors duration-300 group-hover/continue:from-black/80" />
                  <span className="absolute inset-0 flex items-center justify-center text-white opacity-0 transition-opacity duration-200 group-hover/continue:opacity-100 group-focus-visible/continue:opacity-100">
                    <span className="flex size-14 items-center justify-center rounded-full bg-primary text-primary-foreground shadow-lg transition-transform duration-300 group-hover/continue:scale-110">
                      <Play size={22} fill="currentColor" />
                    </span>
                  </span>
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white transition-transform duration-300 group-hover/continue:-translate-y-0.5">
                    <p className="line-clamp-1 text-lg font-bold">{entry.title}</p>
                    <p className="mt-1 text-sm text-white/75">
                      {episodeLabel} · Resume at {formatTime(entry.currentTime)}
                    </p>
                  </div>
                  <div
                    role="progressbar"
                    aria-label={`${entry.title} playback progress`}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-valuenow={Math.round(progressPercent)}
                    className="absolute inset-x-0 bottom-0 z-10 h-1.5 bg-black/60 transition-[height] duration-300 group-hover/continue:h-2"
                  >
                    <div
                      className="h-full bg-primary transition-[width] duration-300"
                      style={{ width: `${progressPercent}%` }}
                    />
                  </div>
                </div>
              </Link>
            );
          })}
        </MovieRowScroller>
      )}
    </section>
  );
}
