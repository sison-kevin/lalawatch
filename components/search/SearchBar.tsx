"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Clapperboard,
  LoaderCircle,
  RotateCw,
  Search,
  Sparkles,
  X,
} from "lucide-react";
import SearchMovieCard, {
  type SearchResult,
} from "../movie/SearchMovieCard";

type SearchItem = Omit<SearchResult, "media_type"> & {
  media_type?: string;
};

type SearchResponse = {
  results?: SearchItem[];
  total_pages?: number;
};

const suggestions = ["Comedy", "Adventure", "Mystery", "Sci-fi"];

function deduplicateResults(results: SearchResult[]) {
  const seen = new Set<string>();
  return results.filter((result) => {
    const key = `${result.media_type}-${result.id}`;
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");
  const [movies, setMovies] = useState<SearchResult[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(false);
  const [loadMoreError, setLoadMoreError] = useState(false);
  const [retryToken, setRetryToken] = useState(0);
  const searchInputRef = useRef<HTMLInputElement>(null);
  const loadMoreSentinelRef = useRef<HTMLDivElement>(null);
  const loadingMoreRef = useRef(false);

  useEffect(() => {
    function focusSearchInput() {
      if (window.sessionStorage.getItem("lalawatch:focus-search") !== "true") {
        return;
      }

      window.sessionStorage.removeItem("lalawatch:focus-search");
      searchInputRef.current?.focus();
    }

    focusSearchInput();
    window.addEventListener("lalawatch:focus-search", focusSearchInput);
    return () =>
      window.removeEventListener("lalawatch:focus-search", focusSearchInput);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => setDebouncedQuery(query.trim()), 400);
    return () => clearTimeout(timer);
  }, [query]);

  useEffect(() => {
    if (!debouncedQuery) return;

    const controller = new AbortController();

    async function searchMovies() {
      try {
        setLoading(true);
        if (page === 1) setError(false);
        else setLoadMoreError(false);

        const response = await fetch(
          `/api/search?query=${encodeURIComponent(debouncedQuery)}&page=${page}`,
          { signal: controller.signal },
        );
        if (!response.ok) {
          throw new Error(`Search request failed with status ${response.status}`);
        }

        const data = (await response.json()) as SearchResponse;
        const filteredResults = (data.results ?? []).filter(
          (item): item is SearchResult =>
            (item.media_type === "movie" || item.media_type === "tv") &&
            Boolean(item.poster_path || item.backdrop_path),
        );

        setMovies((currentResults) =>
          deduplicateResults(
            page === 1 ? filteredResults : [...currentResults, ...filteredResults],
          ),
        );
        setTotalPages(Math.max(1, data.total_pages ?? 1));
      } catch (requestError) {
        if (controller.signal.aborted) return;

        console.error("Search request failed:", requestError);
        if (page === 1) {
          setMovies([]);
          setError(true);
        } else {
          setLoadMoreError(true);
        }
      } finally {
        if (!controller.signal.aborted) {
          setLoading(false);
          loadingMoreRef.current = false;
        }
      }
    }

    void searchMovies();
    return () => controller.abort();
  }, [debouncedQuery, page, retryToken]);

  const waitingForQuery =
    Boolean(query.trim()) && query.trim() !== debouncedQuery;
  const isInitialLoading = waitingForQuery || (loading && page === 1);

  function updateQuery(value: string) {
    setQuery(value);
    setPage(1);
    setMovies([]);
    setTotalPages(1);
    setError(false);
    setLoadMoreError(false);
    loadingMoreRef.current = false;
  }

  useEffect(() => {
    const sentinel = loadMoreSentinelRef.current;
    if (
      !sentinel ||
      !debouncedQuery ||
      !movies.length ||
      page >= totalPages ||
      loading ||
      waitingForQuery ||
      loadMoreError ||
      loadingMoreRef.current
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting || loadingMoreRef.current) return;

        loadingMoreRef.current = true;
        observer.disconnect();
        setLoadMoreError(false);
        setPage((currentPage) => currentPage + 1);
      },
      { rootMargin: "500px 0px" },
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [
    debouncedQuery,
    loadMoreError,
    loading,
    movies.length,
    page,
    totalPages,
    waitingForQuery,
  ]);

  return (
    <div className="mt-9">
      <div className="group relative">
        <div className="pointer-events-none absolute -inset-1 rounded-[1.65rem] bg-primary/10 opacity-0 blur-xl transition duration-500 group-focus-within:opacity-100" />
        <div className="theme-surface relative flex items-center gap-3 rounded-2xl border border-input bg-card p-2 shadow-lg shadow-foreground/[0.04] transition duration-300 focus-within:-translate-y-0.5 focus-within:border-primary/60 focus-within:ring-4 focus-within:ring-ring/15 sm:rounded-[1.4rem] sm:p-2.5">
          <Search
            aria-hidden="true"
            className="ml-3 size-5 shrink-0 text-muted-foreground transition-colors group-focus-within:text-primary sm:ml-4"
          />
          <input
            ref={searchInputRef}
            id="search-input"
            type="text"
            value={query}
            placeholder="Search movies, shows, actors..."
            aria-label="Search movies and TV shows"
            aria-describedby="search-hint"
            autoComplete="off"
            onChange={(event) => updateQuery(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Escape") updateQuery("");
            }}
            className="h-12 min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground/80 sm:h-14 sm:text-lg"
          />
          {query && (
            <button
              type="button"
              onClick={() => updateQuery("")}
              aria-label="Clear search"
              className="mr-1 grid size-10 shrink-0 place-items-center rounded-xl text-muted-foreground transition hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <X size={18} />
            </button>
          )}
          {isInitialLoading && (
            <span className="mr-3 hidden shrink-0 rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground sm:inline-flex">
              Searching
            </span>
          )}
        </div>
      </div>
      <p
        id="search-hint"
        className="mt-3 px-1 text-sm text-muted-foreground"
      >
        Search by title, actor, or keyword
      </p>

      <div className="mt-10 min-h-56" aria-busy={isInitialLoading || loading}>
        {!query.trim() ? (
          <div className="search-content-enter theme-surface mx-auto max-w-3xl rounded-3xl border border-border/70 bg-card/70 px-6 py-8 text-center shadow-sm sm:px-10 sm:py-10">
            <div className="mx-auto grid size-14 place-items-center rounded-2xl bg-primary/10 text-primary">
              <Clapperboard size={25} strokeWidth={1.8} />
            </div>
            <h2 className="mt-5 text-xl font-bold tracking-tight text-foreground sm:text-2xl">
              Not sure what to watch?
            </h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-6 text-muted-foreground sm:text-base">
              Search for a title, an actor, or pick a mood to get started.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-2">
              {suggestions.map((suggestion) => (
                <button
                  key={suggestion}
                  type="button"
                  onClick={() => updateQuery(suggestion)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/70 px-4 py-2 text-sm font-medium text-muted-foreground transition duration-200 hover:-translate-y-0.5 hover:border-primary/40 hover:bg-primary/10 hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transform-none"
                >
                  <Sparkles size={14} />
                  {suggestion}
                </button>
              ))}
            </div>
          </div>
        ) : isInitialLoading ? (
          <div role="status" aria-label="Searching titles">
            <span className="sr-only">Searching titles...</span>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
              {Array.from({ length: 10 }, (_, index) => (
                <div key={index} className="motion-reduce:animate-none">
                  <div className="aspect-[2/3] animate-pulse rounded-2xl bg-secondary motion-reduce:animate-none" />
                  <div className="mt-3 h-4 w-4/5 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
                  <div className="mt-2 h-3 w-2/5 animate-pulse rounded bg-secondary motion-reduce:animate-none" />
                </div>
              ))}
            </div>
          </div>
        ) : error ? (
          <div
            role="alert"
            className="search-content-enter mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-destructive/20 bg-destructive/5 px-6 py-10 text-center"
          >
            <AlertCircle className="size-8 text-destructive" />
            <h2 className="mt-4 text-lg font-bold text-foreground">
              Search is temporarily unavailable
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Please check your connection and try another search.
            </p>
          </div>
        ) : movies.length === 0 ? (
          <div className="search-content-enter mx-auto flex max-w-xl flex-col items-center rounded-3xl border border-border/70 bg-card/60 px-6 py-10 text-center">
            <Search className="size-8 text-muted-foreground" />
            <h2 className="mt-4 text-lg font-bold text-foreground">
              No matches for “{debouncedQuery}”
            </h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Try a different title, actor, or keyword.
            </p>
          </div>
        ) : (
          <>
            <div className="search-content-enter mb-6 flex flex-wrap items-end justify-between gap-3 border-b border-border/70 pb-4">
              <div>
                <p className="text-xs font-bold uppercase tracking-[0.16em] text-primary">
                  Search results
                </p>
                <h2 className="mt-1 text-xl font-bold text-foreground sm:text-2xl">
                  “{debouncedQuery}”
                </h2>
              </div>
              <span className="rounded-full bg-secondary px-3 py-1.5 text-xs font-semibold text-muted-foreground">
                {movies.length} {movies.length === 1 ? "match" : "matches"}{" "}
                loaded
              </span>
            </div>
            <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
              {movies.map((movie, index) => (
                <div
                  key={`${movie.media_type}-${movie.id}`}
                  className="search-result-enter"
                  style={{ animationDelay: `${Math.min(index, 9) * 55}ms` }}
                >
                  <SearchMovieCard movie={movie} />
                </div>
              ))}
            </div>
            {loading && page > 1 && (
              <div
                role="status"
                className="flex items-center justify-center gap-3 py-12 text-sm font-medium text-muted-foreground"
              >
                <LoaderCircle
                  aria-hidden="true"
                  className="size-5 animate-spin motion-reduce:animate-none"
                />
                Loading more titles...
              </div>
            )}
            {loadMoreError && (
              <div
                role="alert"
                className="search-content-enter mt-8 flex flex-wrap items-center justify-center gap-4 rounded-2xl border border-destructive/20 bg-destructive/5 px-5 py-4 text-sm text-muted-foreground"
              >
                <span>Couldn’t load more titles.</span>
                <button
                  type="button"
                  onClick={() => {
                    loadingMoreRef.current = true;
                    setLoadMoreError(false);
                    setRetryToken((currentToken) => currentToken + 1);
                  }}
                  className="inline-flex items-center gap-2 rounded-full bg-card px-4 py-2 font-semibold text-foreground shadow-sm transition hover:bg-accent focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                >
                  <RotateCw size={15} />
                  Try again
                </button>
              </div>
            )}
            {!loading && !loadMoreError && page < totalPages && (
              <div
                ref={loadMoreSentinelRef}
                aria-hidden="true"
                className="h-10"
              />
            )}
            {!loading && !loadMoreError && page >= totalPages && totalPages > 1 && (
              <p className="mt-8 text-center text-sm text-muted-foreground">
                You’ve reached the end of the results.
              </p>
            )}
          </>
        )}
      </div>
    </div>
  );
}
