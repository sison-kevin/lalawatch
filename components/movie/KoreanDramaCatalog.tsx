"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { TMDBPopularTitle } from "@/lib/tmdb";
import SearchMovieCard from "./SearchMovieCard";

type CatalogPage = {
  page: number;
  totalPages: number;
  results: TMDBPopularTitle[];
};

type KoreanDramaCatalogProps = {
  initialItems: TMDBPopularTitle[];
  initialPage: number;
  totalPages: number;
};

function isKoreanDramaTitle(value: unknown): value is TMDBPopularTitle {
  if (typeof value !== "object" || value === null) return false;
  const title = value as Record<string, unknown>;

  return (
    typeof title.id === "number" &&
    typeof title.vote_average === "number" &&
    typeof title.popularity === "number" &&
    (title.poster_path === null || typeof title.poster_path === "string") &&
    (title.backdrop_path === null || typeof title.backdrop_path === "string")
  );
}

function isCatalogPage(value: unknown): value is CatalogPage {
  if (typeof value !== "object" || value === null) return false;
  const data = value as Record<string, unknown>;

  return (
    typeof data.page === "number" &&
    Number.isSafeInteger(data.page) &&
    typeof data.totalPages === "number" &&
    Number.isSafeInteger(data.totalPages) &&
    Array.isArray(data.results) &&
    data.results.every(isKoreanDramaTitle)
  );
}

export default function KoreanDramaCatalog({
  initialItems,
  initialPage,
  totalPages: initialTotalPages,
}: KoreanDramaCatalogProps) {
  const [items, setItems] = useState(initialItems);
  const [page, setPage] = useState(initialPage);
  const [totalPages, setTotalPages] = useState(initialTotalPages);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const sentinelRef = useRef<HTMLDivElement>(null);
  const requestInFlightRef = useRef(false);

  const loadNextPage = useCallback(async () => {
    if (requestInFlightRef.current || page >= totalPages) return;

    requestInFlightRef.current = true;
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`/api/korean-dramas?page=${page + 1}`);
      if (!response.ok) {
        throw new Error(
          `Korean drama request failed with status ${response.status}.`,
        );
      }

      const payload: unknown = await response.json();
      if (!isCatalogPage(payload)) {
        throw new Error("The Korean drama response had an unexpected format.");
      }

      setItems((currentItems) => {
        const existingIds = new Set(currentItems.map((item) => item.id));
        return [
          ...currentItems,
          ...payload.results.filter((item) => !existingIds.has(item.id)),
        ];
      });
      setPage(payload.page);
      setTotalPages(payload.totalPages);
    } catch (loadError) {
      console.error("Could not load more Korean dramas:", loadError);
      setError("Could not load more Korean dramas. Please try again.");
    } finally {
      requestInFlightRef.current = false;
      setLoading(false);
    }
  }, [page, totalPages]);

  useEffect(() => {
    const sentinel = sentinelRef.current;
    if (!sentinel || loading || error || page >= totalPages) return;

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) void loadNextPage();
      },
      { rootMargin: "600px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [error, loadNextPage, loading, page, totalPages]);

  return (
    <section aria-label="Korean dramas sorted by latest release" className="space-y-6">
      <p className="text-right text-sm text-muted-foreground">
        {items.length} Korean dramas loaded
      </p>

      {items.length > 0 ? (
        <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
          {items.map((show) => (
            <SearchMovieCard
              key={show.id}
              movie={{ ...show, media_type: "tv" }}
            />
          ))}
        </div>
      ) : (
        <p className="rounded-2xl border border-border bg-card px-5 py-6 text-sm text-muted-foreground">
          No Korean dramas are currently available.
        </p>
      )}

      {error ? (
        <div className="flex justify-center">
          <div role="alert" className="text-center text-sm text-destructive">
            <p>{error}</p>
            <button
              type="button"
              onClick={() => void loadNextPage()}
              className="mt-2 font-semibold underline underline-offset-4"
            >
              Try again
            </button>
          </div>
        </div>
      ) : page < totalPages ? (
        <div
          ref={sentinelRef}
          className="flex min-h-12 items-center justify-center"
          role="status"
          aria-live="polite"
        >
          {loading && (
            <span className="text-sm text-muted-foreground">
              Loading more Korean dramas...
            </span>
          )}
        </div>
      ) : (
        <p className="py-4 text-center text-sm text-muted-foreground">
          You&apos;ve reached the end of Korean dramas.
        </p>
      )}
    </section>
  );
}
