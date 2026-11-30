"use client";

import Image from "next/image";
import Link from "next/link";
import { Search, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import type { AniListAnimeSummary } from "@/lib/anilist";
import { getAnimeImage, getAnimeTitle } from "./anime-utils";

type AnimeSearchResponse = {
  results?: AniListAnimeSummary[];
  error?: string;
};

function isAnimeSearchResponse(value: unknown): value is AnimeSearchResponse {
  if (typeof value !== "object" || value === null) return false;

  const data = value as Record<string, unknown>;
  return (
    (data.results === undefined ||
      (Array.isArray(data.results) &&
        data.results.every(
          (item) =>
            typeof item === "object" &&
            item !== null &&
            "id" in item &&
            typeof item.id === "number" &&
            "title" in item &&
            typeof item.title === "object" &&
            item.title !== null,
        ))) &&
    (data.error === undefined || typeof data.error === "string")
  );
}

export default function AnimeSearchButton() {
  const [isOpen, setIsOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<AniListAnimeSummary[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const searchRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    inputRef.current?.focus();

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !searchRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  useEffect(() => {
    const trimmedQuery = query.trim();
    if (!isOpen || !trimmedQuery) return;

    const controller = new AbortController();
    const timeout = window.setTimeout(async () => {
      setLoading(true);
      setError("");

      try {
        const response = await fetch(
          `/api/anime/search?query=${encodeURIComponent(trimmedQuery)}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Anime search failed with status ${response.status}.`);
        }

        const payload: unknown = await response.json();
        if (!isAnimeSearchResponse(payload)) {
          throw new Error("Anime search returned an unexpected response.");
        }

        setResults(payload.results ?? []);
      } catch (searchError) {
        if (controller.signal.aborted) return;

        console.error("Could not search anime:", searchError);
        setResults([]);
        setError("Anime search is unavailable. Please try again.");
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }, 350);

    return () => {
      window.clearTimeout(timeout);
      controller.abort();
    };
  }, [isOpen, query]);

  function updateQuery(value: string) {
    setQuery(value);
    setResults([]);
    setError("");
    setLoading(false);
  }

  return (
    <div ref={searchRef}>
      <button
        type="button"
        aria-label="Search anime"
        aria-expanded={isOpen}
        aria-controls="anime-search-panel"
        onClick={() => setIsOpen((open) => !open)}
        className="grid size-10 place-items-center rounded-full text-foreground/75 transition duration-200 hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
      >
        <Search size={19} strokeWidth={2.2} />
      </button>

      {isOpen && (
        <section
          id="anime-search-panel"
          aria-label="Search anime"
          className="theme-surface fixed right-4 top-[6.5rem] z-[60] w-[min(24rem,calc(100vw-2rem))] overflow-hidden rounded-3xl border border-border bg-popover text-popover-foreground shadow-[0_24px_70px_-28px_rgba(20,30,25,0.45)] md:top-[4.75rem]"
        >
          <div className="border-b border-border p-4">
            <label
              htmlFor="anime-navbar-search"
              className="mb-2 block text-sm font-bold"
            >
              Search anime
            </label>
            <div className="flex items-center gap-2 rounded-2xl border border-input bg-card px-3 focus-within:border-primary">
              <Search size={17} className="shrink-0 text-muted-foreground" />
              <input
                ref={inputRef}
                id="anime-navbar-search"
                type="search"
                value={query}
                maxLength={100}
                onChange={(event) => updateQuery(event.target.value)}
                placeholder="Search anime titles..."
                className="min-w-0 flex-1 bg-transparent py-3 text-sm text-foreground outline-none placeholder:text-muted-foreground"
              />
              {query && (
                <button
                  type="button"
                  aria-label="Clear anime search"
                  onClick={() => updateQuery("")}
                  className="rounded-full p-1 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                >
                  <X size={16} />
                </button>
              )}
            </div>
          </div>

          {query.trim() && (
            <div className="max-h-[min(26rem,60vh)] overflow-y-auto p-2">
              {loading ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  Searching anime...
                </p>
              ) : error ? (
                <p role="alert" className="px-3 py-6 text-center text-sm text-destructive">
                  {error}
                </p>
              ) : results.length === 0 ? (
                <p className="px-3 py-6 text-center text-sm text-muted-foreground">
                  No anime found.
                </p>
              ) : (
                <ul className="space-y-1">
                  {results.map((anime) => {
                    const title = getAnimeTitle(anime);
                    const image = getAnimeImage(anime);

                    return (
                      <li key={anime.id}>
                        <Link
                          href={`/anime/${anime.id}`}
                          onClick={() => setIsOpen(false)}
                          className="flex items-center gap-3 rounded-2xl p-2 transition hover:bg-accent"
                        >
                          <span className="relative size-14 shrink-0 overflow-hidden rounded-xl bg-secondary">
                            {image && (
                              <Image
                                src={image}
                                alt=""
                                fill
                                sizes="56px"
                                className="object-cover"
                              />
                            )}
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block line-clamp-2 text-sm font-semibold text-foreground">
                              {title}
                            </span>
                            <span className="mt-1 block text-xs text-muted-foreground">
                              {[anime.format, anime.seasonYear]
                                .filter(Boolean)
                                .join(" · ") || "Anime"}
                            </span>
                          </span>
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          )}
        </section>
      )}
    </div>
  );
}
