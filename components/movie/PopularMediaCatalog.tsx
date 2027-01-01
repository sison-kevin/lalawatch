"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import SearchMovieCard, { type SearchResult } from "./SearchMovieCard";

type CatalogType = "movies" | "tv-shows";

type CatalogPage = {
  page: number;
  totalPages: number;
  results: SearchResult[];
};

type PopularMediaCatalogProps = {
  catalogType: CatalogType;
  title: string;
  initialItems: SearchResult[];
  initialPage: number;
  totalPages: number;
  pageEndpoint?: string;
};

function sortByPopularity(items: SearchResult[]) {
  return [...items].sort(
    (first, second) =>
      (second.popularity ?? 0) - (first.popularity ?? 0),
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
    data.results.every(
      (item) =>
        typeof item === "object" &&
        item !== null &&
        "id" in item &&
        typeof item.id === "number" &&
        "media_type" in item &&
        (item.media_type === "movie" || item.media_type === "tv"),
    )
  );
}

export default function PopularMediaCatalog({
  catalogType,
  title,
  initialItems,
  initialPage,
  totalPages: initialTotalPages,
  pageEndpoint,
}: PopularMediaCatalogProps) {
  const [items, setItems] = useState(() => sortByPopularity(initialItems));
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
      const response = await fetch(
        `${pageEndpoint ?? `/api/catalog/${catalogType}`}?page=${page + 1}`,
      );
      if (!response.ok) {
        throw new Error(`Catalog request failed with status ${response.status}.`);
      }

      const payload: unknown = await response.json();
      if (!isCatalogPage(payload)) {
        throw new Error("The catalog response had an unexpected format.");
      }

      setItems((currentItems) => {
        const existingIds = new Set(
          currentItems.map((item) => `${item.media_type}-${item.id}`),
        );
        return sortByPopularity([
          ...currentItems,
          ...payload.results.filter(
            (item) => !existingIds.has(`${item.media_type}-${item.id}`),
          ),
        ]);
      });
      setPage(payload.page);
      setTotalPages(payload.totalPages);
    } catch (loadError) {
      console.error("Failed to load the next catalog page:", loadError);
      setError("Could not load more titles. Please try again.");
    } finally {
      requestInFlightRef.current = false;
      setLoading(false);
    }
  }, [catalogType, page, pageEndpoint, totalPages]);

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
    <section aria-label={`${title} sorted by popularity`} className="space-y-6">
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-3xl font-bold text-foreground sm:text-4xl">{title}</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Most popular first
          </p>
        </div>
        <p className="text-sm text-muted-foreground">{items.length} titles</p>
      </header>

      <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-5 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6">
        {items.map((item) => (
          <SearchMovieCard key={`${item.media_type}-${item.id}`} movie={item} />
        ))}
      </div>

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
          {loading && <span className="text-sm text-muted-foreground">Loading more titles...</span>}
        </div>
      ) : (
        <p className="py-4 text-center text-sm text-muted-foreground">
          You&apos;ve reached the end.
        </p>
      )}
    </section>
  );
}
