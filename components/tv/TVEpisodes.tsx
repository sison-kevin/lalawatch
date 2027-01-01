"use client";

import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownWideNarrow,
  CalendarDays,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Clapperboard,
  Clock3,
  Grid2X2,
  List,
  Play,
  Search,
  Star,
  X,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import PlayerSelector from "@/components/player/PlayerSelector";
import {
  CONTINUE_WATCHING_EVENT,
  getContinueWatchingProgress,
} from "@/lib/continue-watching";
import type { StreamingPlayerId } from "@/lib/streaming-players";
import type { TMDBTVEpisode, TMDBTVSeason } from "@/lib/tmdb";

type TVEpisodesProps = {
  showId: number;
  seasons: TMDBTVSeason[];
  initialEpisodes: TMDBTVEpisode[];
  initialError?: string;
};

type ViewMode = "carousel" | "list";
type SortOrder = "ascending" | "descending";

function EpisodeProgressBar({
  label,
  percent,
  trackClassName,
}: {
  label: string;
  percent: number;
  trackClassName: string;
}) {
  const clampedPercent = Math.min(100, Math.max(0, percent));

  return (
    <div
      role="progressbar"
      aria-label={label}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-valuenow={Math.round(clampedPercent)}
      className={`absolute inset-x-0 bottom-0 z-10 h-1.5 ${trackClassName}`}
    >
      <div
        className="h-full bg-primary transition-[width] duration-300"
        style={{ width: `${clampedPercent}%` }}
      />
    </div>
  );
}

function formatEpisodeDate(airDate: string | null) {
  if (!airDate) return null;

  const date = new Date(`${airDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return airDate;

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

export default function TVEpisodes({
  showId,
  seasons,
  initialEpisodes,
  initialError = "",
}: TVEpisodesProps) {
  const requestId = useRef(0);
  const carouselRef = useRef<HTMLDivElement>(null);
  const seasonMenuRef = useRef<HTMLDivElement>(null);
  const displayedSeasons = useMemo(() => {
    const availableSeasons = seasons.filter(
      (season) => season.episode_count > 0,
    );
    const regularSeasons = availableSeasons.filter(
      (season) => season.season_number > 0,
    );
    return regularSeasons.length > 0 ? regularSeasons : availableSeasons;
  }, [seasons]);
  const [selectedSeason, setSelectedSeason] = useState(
    displayedSeasons[0]?.season_number ?? 0,
  );
  const [seasonMenuOpen, setSeasonMenuOpen] = useState(false);
  const [episodes, setEpisodes] = useState(initialEpisodes);
  const [episodeProgress, setEpisodeProgress] = useState<
    Record<number, number>
  >({});
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(initialError);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState("");
  const [sortOrder, setSortOrder] = useState<SortOrder>("ascending");
  const [viewMode, setViewMode] = useState<ViewMode>("carousel");
  const [player, setPlayer] = useState<StreamingPlayerId>("vidarium");

  const loadSeason = useCallback(
    async (seasonNumber: number) => {
      const currentRequestId = ++requestId.current;
      setLoading(true);
      setError("");
      setEpisodes([]);

      try {
        const response = await fetch(
          `/api/tv/${showId}/season/${seasonNumber}`,
        );
        if (!response.ok) {
          throw new Error(`Season request failed with status ${response.status}`);
        }

        const season =
          (await response.json()) as { episodes?: TMDBTVEpisode[] };
        if (!Array.isArray(season.episodes)) {
          throw new Error("Season response did not contain episode data.");
        }

        if (currentRequestId === requestId.current) {
          setEpisodes(season.episodes);
        }
      } catch (loadError) {
        if (currentRequestId === requestId.current) {
          console.error("Failed to load TV season episodes:", loadError);
          setError("Episodes could not be loaded. Please try again.");
        }
      } finally {
        if (currentRequestId === requestId.current) {
          setLoading(false);
        }
      }
    },
    [showId],
  );

  const filteredEpisodes = useMemo(() => {
    const query = searchTerm.trim().toLowerCase();
    return episodes
      .filter(
        (episode) =>
          !query ||
          episode.name.toLowerCase().includes(query) ||
          episode.overview.toLowerCase().includes(query),
      )
      .sort((a, b) =>
        sortOrder === "ascending"
          ? a.episode_number - b.episode_number
          : b.episode_number - a.episode_number,
      );
  }, [episodes, searchTerm, sortOrder]);

  useEffect(() => {
    function updateEpisodeProgress() {
      const progressByEpisode: Record<number, number> = {};

      for (const episode of episodes) {
        const progress = getContinueWatchingProgress({
          mediaType: "tv",
          mediaId: showId,
          seasonNumber: selectedSeason,
          episodeNumber: episode.episode_number,
        });
        if (!progress) continue;

        const duration = progress.duration ?? (episode.runtime || 0) * 60;
        if (duration <= 0) continue;

        progressByEpisode[episode.episode_number] = Math.min(
          100,
          (progress.currentTime / duration) * 100,
        );
      }

      setEpisodeProgress(progressByEpisode);
    }

    updateEpisodeProgress();
    window.addEventListener(CONTINUE_WATCHING_EVENT, updateEpisodeProgress);
    window.addEventListener("storage", updateEpisodeProgress);
    return () => {
      window.removeEventListener(
        CONTINUE_WATCHING_EVENT,
        updateEpisodeProgress,
      );
      window.removeEventListener("storage", updateEpisodeProgress);
    };
  }, [episodes, selectedSeason, showId]);

  useEffect(() => {
    if (!seasonMenuOpen) return;

    function closeSeasonMenu(event: MouseEvent) {
      if (
        seasonMenuRef.current &&
        !seasonMenuRef.current.contains(event.target as Node)
      ) {
        setSeasonMenuOpen(false);
      }
    }

    function closeSeasonMenuWithKeyboard(event: KeyboardEvent) {
      if (event.key === "Escape") setSeasonMenuOpen(false);
    }

    document.addEventListener("mousedown", closeSeasonMenu);
    document.addEventListener("keydown", closeSeasonMenuWithKeyboard);
    return () => {
      document.removeEventListener("mousedown", closeSeasonMenu);
      document.removeEventListener("keydown", closeSeasonMenuWithKeyboard);
    };
  }, [seasonMenuOpen]);

  function scrollCarousel(direction: -1 | 1) {
    const carousel = carouselRef.current;
    if (!carousel) return;

    carousel.scrollBy({
      left: direction * Math.max(carousel.clientWidth * 0.85, 320),
      behavior: "smooth",
    });
  }

  if (displayedSeasons.length === 0) {
    return null;
  }

  return (
    <section
      aria-labelledby="episodes-heading"
      className="mx-auto max-w-7xl px-5 pb-12 pt-8 sm:px-8 sm:pt-12"
    >
      <h2 id="episodes-heading" className="sr-only">
        Episodes
      </h2>
      <div className="mb-6 flex flex-wrap items-center justify-between gap-5">
        <div ref={seasonMenuRef} className="relative">
          <button
            type="button"
            id="episode-season"
            aria-haspopup="menu"
            aria-expanded={seasonMenuOpen}
            onClick={() => setSeasonMenuOpen((open) => !open)}
            className="flex items-center gap-2 text-2xl font-extrabold text-foreground outline-none transition sm:text-3xl"
          >
            {displayedSeasons.find(
              (season) => season.season_number === selectedSeason,
            )?.name || `Season ${selectedSeason}`}
            <ChevronDown
              size={20}
              strokeWidth={2.5}
              className={`mt-0.5 transition-transform ${
                seasonMenuOpen ? "rotate-180" : ""
              }`}
            />
          </button>

          {seasonMenuOpen && (
            <div
              role="menu"
              aria-label="Select season"
              className="absolute left-0 top-full z-30 mt-3 w-56 overflow-hidden rounded-lg border border-border bg-card py-2 shadow-2xl"
            >
              {displayedSeasons.map((season) => {
                const isSelected = season.season_number === selectedSeason;
                return (
                  <button
                    key={season.season_number}
                    type="button"
                    role="menuitem"
                    onClick={() => {
                      setSelectedSeason(season.season_number);
                      setSeasonMenuOpen(false);
                      void loadSeason(season.season_number);
                    }}
                    className={`flex w-full items-center px-4 py-2.5 text-left text-sm font-medium transition ${
                      isSelected
                        ? "bg-accent text-foreground"
                        : "text-muted-foreground hover:bg-accent/70 hover:text-foreground"
                    }`}
                  >
                    {season.name || `Season ${season.season_number}`}
                  </button>
                );
              })}
            </div>
          )}
          <p className="mt-1 text-sm text-muted-foreground">
            {error
              ? "Episodes unavailable"
              : loading
              ? "Loading episodes..."
              : `${episodes.length} ${episodes.length === 1 ? "episode" : "episodes"}`}
          </p>
        </div>

        <div className="flex items-center gap-2">
          <PlayerSelector
            mediaType="tv"
            value={player}
            onChange={setPlayer}
          />
          {searchOpen && (
            <label className="sr-only" htmlFor="episode-search">
              Search episodes
            </label>
          )}
          {searchOpen && (
            <input
              id="episode-search"
              autoFocus
              type="search"
              value={searchTerm}
              onChange={(event) => setSearchTerm(event.target.value)}
              placeholder="Search episodes"
              className="theme-surface w-40 rounded-full border border-input bg-card px-4 py-2 text-sm text-foreground outline-none placeholder:text-muted-foreground focus:border-primary sm:w-56"
            />
          )}
          <button
            type="button"
            onClick={() => {
              setSearchOpen((open) => !open);
              setSearchTerm("");
            }}
            aria-label={searchOpen ? "Close episode search" : "Search episodes"}
            className="theme-surface rounded-full bg-card p-3 text-foreground shadow-sm transition hover:bg-accent"
          >
            {searchOpen ? <X size={18} /> : <Search size={18} />}
          </button>
          <button
            type="button"
            onClick={() =>
              setSortOrder((order) =>
                order === "ascending" ? "descending" : "ascending",
              )
            }
            aria-label={`Sort episodes ${sortOrder === "ascending" ? "descending" : "ascending"}`}
            title={`Sort ${sortOrder === "ascending" ? "descending" : "ascending"}`}
            className="theme-surface rounded-full bg-card p-3 text-foreground shadow-sm transition hover:bg-accent"
          >
            <ArrowDownWideNarrow size={18} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("list")}
            aria-label="List view"
            aria-pressed={viewMode === "list"}
            className={`rounded-full p-3 transition ${
              viewMode === "list"
                ? "bg-primary text-primary-foreground"
                : "theme-surface bg-card text-foreground hover:bg-accent"
            }`}
          >
            <List size={18} />
          </button>
          <button
            type="button"
            onClick={() => setViewMode("carousel")}
            aria-label="Carousel view"
            aria-pressed={viewMode === "carousel"}
            className={`rounded-full p-3 transition ${
              viewMode === "carousel"
                ? "bg-primary text-primary-foreground"
                : "theme-surface bg-card text-foreground hover:bg-accent"
            }`}
          >
            <Grid2X2 size={18} />
          </button>
        </div>
      </div>

      {error && (
        <p
          role="alert"
          className="rounded-xl border border-destructive/20 bg-destructive/5 p-4 text-destructive"
        >
          {error}
        </p>
      )}
      {!loading && !error && filteredEpisodes.length === 0 && (
        <p className="theme-surface rounded-xl border border-border bg-card p-6 text-muted-foreground">
          {episodes.length === 0
            ? "No episodes are listed for this season."
            : "No episodes match your search."}
        </p>
      )}

      {filteredEpisodes.length > 0 && (
        viewMode === "carousel" ? (
          <div className="group relative">
            <button
              type="button"
              onClick={() => scrollCarousel(-1)}
              aria-label="Show previous episodes"
              className="theme-surface absolute left-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-card/90 p-3 text-foreground shadow-lg transition hover:scale-105 hover:bg-accent focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronLeft size={22} />
            </button>
            <div
              ref={carouselRef}
              aria-label="Episodes carousel"
              className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain scroll-smooth pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
            >
              {filteredEpisodes.map((episode) => (
                <Link
                  key={episode.id}
                  href={`/watch/tv/${showId}?season=${selectedSeason}&episode=${episode.episode_number}&fullscreen=1&autoplay=true&nextEpisode=true&autoplayNextEpisode=true&player=${player}`}
                  className="group/episode relative block aspect-[16/9] min-w-[88%] snap-start overflow-hidden rounded-2xl border border-border bg-card text-left transition duration-300 hover:scale-[1.01] hover:border-primary/50 sm:min-w-[calc(50%-0.5rem)] xl:min-w-[calc(33.333%-0.75rem)]"
                >
                  {episode.still_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w780${episode.still_path}`}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 88vw, (max-width: 1280px) 50vw, 33vw"
                      className="object-cover transition duration-500 group-hover/episode:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 bg-gradient-to-br from-primary/20 via-secondary to-background" />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-black/65 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 sm:p-5">
                    <div className="flex items-center justify-between gap-4">
                      <h3 className="truncate text-lg font-bold text-white sm:text-xl">
                        {episode.name || `Episode ${episode.episode_number}`}
                      </h3>
                      {episode.vote_average > 0 && (
                        <span className="flex shrink-0 items-center gap-1 text-sm font-semibold text-white">
                          <Star size={14} fill="currentColor" />
                          {episode.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                    <p className="mt-1 text-sm font-medium text-white/80">
                      Episode {episode.episode_number}
                      {episode.runtime ? ` · ${episode.runtime}m` : ""}
                    </p>
                    {episode.overview && (
                      <p className="mt-2 line-clamp-2 text-sm leading-5 text-white/80">
                        {episode.overview}
                      </p>
                    )}
                  </div>
                  <EpisodeProgressBar
                    label={`Season ${selectedSeason}, episode ${episode.episode_number} playback progress`}
                    percent={episodeProgress[episode.episode_number] ?? 0}
                    trackClassName="bg-black/60"
                  />
                </Link>
              ))}
            </div>
            <button
              type="button"
              onClick={() => scrollCarousel(1)}
              aria-label="Show next episodes"
              className="theme-surface absolute right-2 top-1/2 z-10 -translate-y-1/2 rounded-full border border-border bg-card/90 p-3 text-foreground shadow-lg transition hover:scale-105 hover:bg-accent focus-visible:opacity-100 md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredEpisodes.map((episode, index) => (
              <Link
                key={episode.id}
                href={`/watch/tv/${showId}?season=${selectedSeason}&episode=${episode.episode_number}&fullscreen=1&autoplay=true&nextEpisode=true&autoplayNextEpisode=true&player=${player}`}
                aria-label={`Watch season ${selectedSeason}, episode ${episode.episode_number}: ${episode.name || `Episode ${episode.episode_number}`}`}
                className="theme-surface group/episode episode-row-enter relative flex flex-col overflow-hidden rounded-2xl border border-border bg-card/80 text-left shadow-sm transition duration-300 hover:-translate-y-0.5 hover:border-primary/45 hover:shadow-lg motion-reduce:transition-none motion-reduce:hover:translate-y-0 sm:flex-row"
                style={{ animationDelay: `${Math.min(index, 8) * 55}ms` }}
              >
                <div className="relative aspect-video w-full shrink-0 overflow-hidden bg-secondary sm:aspect-auto sm:w-56 md:w-64">
                  {episode.still_path ? (
                    <Image
                      src={`https://image.tmdb.org/t/p/w780${episode.still_path}`}
                      alt=""
                      fill
                      sizes="(max-width: 640px) 100vw, 256px"
                      className="object-cover transition duration-500 group-hover/episode:scale-105"
                    />
                  ) : (
                    <div className="absolute inset-0 grid place-items-center bg-gradient-to-br from-primary/20 via-secondary to-background text-primary">
                      <Clapperboard size={30} strokeWidth={1.6} />
                    </div>
                  )}
                  <div className="pointer-events-none absolute inset-0 grid place-items-center bg-foreground/0 transition duration-300 group-hover/episode:bg-foreground/10">
                    <span className="grid size-12 scale-90 place-items-center rounded-full bg-primary text-primary-foreground opacity-0 shadow-lg transition duration-300 group-hover/episode:scale-100 group-hover/episode:opacity-100">
                      <Play size={18} fill="currentColor" />
                    </span>
                  </div>
                </div>
                <div className="flex min-w-0 flex-1 flex-col justify-center gap-4 p-4 sm:flex-row sm:items-center sm:justify-between sm:px-5 sm:py-4 lg:px-6">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs font-medium text-muted-foreground">
                      <span className="rounded-full bg-primary/10 px-2.5 py-1 font-bold uppercase tracking-wide text-primary">
                        Episode {episode.episode_number}
                      </span>
                      {episode.air_date && (
                        <time
                          dateTime={episode.air_date}
                          className="inline-flex items-center gap-1.5"
                        >
                          <CalendarDays size={14} />
                          {formatEpisodeDate(episode.air_date)}
                        </time>
                      )}
                    </div>
                    <h3 className="mt-2 truncate text-base font-bold text-foreground sm:text-lg">
                      {episode.name || `Episode ${episode.episode_number}`}
                    </h3>
                    {episode.overview && (
                      <p className="mt-1 line-clamp-2 text-sm leading-5 text-muted-foreground">
                        {episode.overview}
                      </p>
                    )}
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs font-semibold text-muted-foreground">
                      {episode.runtime && (
                        <span className="inline-flex items-center gap-1.5">
                          <Clock3 size={14} />
                          {episode.runtime} min
                        </span>
                      )}
                      {episode.vote_average > 0 && (
                        <span className="inline-flex items-center gap-1.5 text-primary">
                          <Star size={14} fill="currentColor" />
                          {episode.vote_average.toFixed(1)}
                        </span>
                      )}
                    </div>
                  </div>
                  <span className="inline-flex shrink-0 items-center gap-2 self-end rounded-xl bg-primary/10 px-3.5 py-2.5 text-sm font-bold text-primary transition group-hover/episode:bg-primary group-hover/episode:text-primary-foreground sm:self-auto">
                    <Play size={15} fill="currentColor" />
                    <span className="hidden md:inline">Watch</span>
                  </span>
                </div>
                <EpisodeProgressBar
                  label={`Season ${selectedSeason}, episode ${episode.episode_number} playback progress`}
                  percent={episodeProgress[episode.episode_number] ?? 0}
                  trackClassName="bg-muted"
                />
              </Link>
            ))}
          </div>
        )
      )}
    </section>
  );
}
