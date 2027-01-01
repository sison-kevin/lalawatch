"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight, Play } from "lucide-react";
import { useState } from "react";
import PlayerSelector from "@/components/player/PlayerSelector";
import type { StreamingPlayerId } from "@/lib/streaming-players";
import { getAnimeWatchHref } from "./anime-utils";

const EPISODES_PER_PAGE = 24;

type AnimeEpisodesProps = {
  animeId: number;
  format: string | null;
  episodeCount: number | null;
};

export default function AnimeEpisodes({
  animeId,
  format,
  episodeCount,
}: AnimeEpisodesProps) {
  const [page, setPage] = useState(0);
  const [player, setPlayer] = useState<StreamingPlayerId>("vidarium");
  const hasEpisodeCount =
    typeof episodeCount === "number" && episodeCount > 0;
  const totalPages = hasEpisodeCount
    ? Math.ceil(episodeCount / EPISODES_PER_PAGE)
    : 0;
  const firstEpisode = page * EPISODES_PER_PAGE + 1;
  const lastEpisode = hasEpisodeCount
    ? Math.min(firstEpisode + EPISODES_PER_PAGE - 1, episodeCount)
    : 0;
  const episodes = Array.from(
    { length: Math.max(lastEpisode - firstEpisode + 1, 0) },
    (_, index) => firstEpisode + index,
  );
  const anime = { id: animeId, format };
  const hasNextEpisodes = format !== "MOVIE";

  return (
    <section
      id="episodes"
      aria-labelledby="anime-episodes-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="mb-6 flex flex-wrap items-end justify-between gap-5">
        <div>
          <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-primary">
            Watch guide
          </p>
          <h2
            id="anime-episodes-heading"
            className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
          >
            Episode browser
          </h2>
          <p className="mt-2 text-sm text-muted-foreground">
            {hasEpisodeCount
              ? `${episodeCount} ${episodeCount === 1 ? "episode" : "episodes"}`
              : "Episode count is still being updated"}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <PlayerSelector
            mediaType="anime"
            value={player}
            onChange={setPlayer}
          />
          <form
            action={`/watch/anime/${animeId}`}
            method="get"
            className="theme-surface flex items-center gap-2 rounded-2xl border border-border bg-card p-2 shadow-sm"
          >
            <label htmlFor="anime-episode-jump" className="sr-only">
              Episode number
            </label>
            <input
              id="anime-episode-jump"
              name="episode"
              type="number"
              min={1}
              max={hasEpisodeCount ? episodeCount : undefined}
              defaultValue={1}
              required
              className="w-24 rounded-xl bg-transparent px-3 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground"
            />
            <input type="hidden" name="fullscreen" value="1" />
            <input type="hidden" name="autoplay" value="true" />
            <input type="hidden" name="player" value={player} />
            {hasNextEpisodes && (
              <>
                <input type="hidden" name="nextEpisode" value="true" />
                <input type="hidden" name="episodeSelector" value="true" />
                <input
                  type="hidden"
                  name="autoplayNextEpisode"
                  value="true"
                />
              </>
            )}
            <button
              type="submit"
              className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-primary px-4 py-2 text-sm font-bold text-primary-foreground transition hover:opacity-90"
            >
              <Play size={15} fill="currentColor" />
              Watch
            </button>
          </form>
        </div>
      </div>

      {hasEpisodeCount ? (
        <>
          <div className="grid grid-cols-3 gap-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8">
            {episodes.map((episode) => (
              <Link
                key={episode}
                href={`${getAnimeWatchHref(anime, episode)}&player=${player}`}
                aria-label={`Watch episode ${episode}`}
                className="theme-surface group flex min-h-24 flex-col justify-between rounded-2xl border border-border bg-card p-4 shadow-sm transition duration-200 hover:-translate-y-0.5 hover:border-primary/50 hover:shadow-md"
              >
                <span className="text-xs font-semibold uppercase tracking-wide text-muted-foreground">
                  Episode
                </span>
                <span className="flex items-center justify-between gap-2 text-xl font-black text-foreground">
                  {episode.toString().padStart(2, "0")}
                  <Play
                    size={15}
                    className="text-primary opacity-70 transition group-hover:translate-x-0.5 group-hover:opacity-100"
                    fill="currentColor"
                  />
                </span>
              </Link>
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
              <p className="text-sm text-muted-foreground">
                Episodes {firstEpisode}–{lastEpisode} of {episodeCount}
              </p>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={page === 0}
                  onClick={() => setPage((current) => current - 1)}
                  aria-label="Previous episode page"
                  className="theme-surface rounded-full border border-border bg-card p-2.5 text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronLeft size={18} />
                </button>
                <span className="min-w-16 text-center text-sm font-semibold text-foreground">
                  {page + 1} / {totalPages}
                </span>
                <button
                  type="button"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setPage((current) => current + 1)}
                  aria-label="Next episode page"
                  className="theme-surface rounded-full border border-border bg-card p-2.5 text-foreground transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <ChevronRight size={18} />
                </button>
              </div>
            </div>
          )}
        </>
      ) : (
        <p className="theme-surface rounded-2xl border border-border bg-card p-5 text-sm leading-6 text-muted-foreground">
          AniList has not listed the episode total yet. Enter an episode number
          above, or use Vidy’s episode browser in the player.
        </p>
      )}
    </section>
  );
}
