"use client";

import { useState, useEffect } from "react";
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

export default function SearchBar() {
  const [query, setQuery] = useState("");
  const [debouncedQuery, setDebouncedQuery] = useState("");

  const [movies, setMovies] = useState<SearchResult[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);

  // Debounce the search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedQuery(query);
    }, 500);

    return () => clearTimeout(timer);
  }, [query]);

  // Fetch movies
  useEffect(() => {
    if (!debouncedQuery.trim()) {
      return;
    }

    async function searchMovies() {
    try {
      setLoading(true);

      const response = await fetch(
        `/api/search?query=${encodeURIComponent(
          debouncedQuery
        )}&page=${page}`
      );

      const data = (await response.json()) as SearchResponse;

      // Keep only Movies and TV Shows
      const filteredResults = (data.results ?? []).filter(
        (item): item is SearchResult =>
          (item.media_type === "movie" || item.media_type === "tv") &&
          Boolean(item.poster_path || item.backdrop_path),
      );

      setMovies(filteredResults);
      setTotalPages(data.total_pages || 1);

    } catch (error) {
      console.error(error);
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

    searchMovies();
  }, [debouncedQuery, page]);

  return (
    <>
      {/* Search Input */}
      <input
        type="text"
        placeholder="Search movies and TV shows..."
        value={query}
        aria-label="Search movies and TV shows"
        onChange={(event) => {
          setQuery(event.target.value);
          setPage(1);
        }}
        className="theme-surface w-full rounded-2xl border border-input bg-card px-5 py-4 text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus:border-primary focus:ring-4 focus:ring-ring/15 sm:px-6"
      />

      {/* Search Results */}
      <div className="mt-10">
        {!debouncedQuery.trim() ? null : loading ? (
          <p className="text-center text-muted-foreground">
            Searching...
          </p>
        ) : movies.length === 0 ? (
          <p className="text-center text-muted-foreground">
            No movies or TV shows found.
          </p>
        ) : (
          <div className="grid grid-cols-2 gap-x-4 gap-y-8 sm:grid-cols-3 sm:gap-x-6 lg:grid-cols-5">
            {movies.map((movie) => (
              <SearchMovieCard
                key={`${movie.media_type}-${movie.id}`}
                movie={movie}
              />
            ))}
          </div>
        )}
      </div>

      {/* Pagination */}
      {debouncedQuery.trim() && movies.length > 0 && (
        <div className="mt-10 flex items-center justify-center gap-6">
          <button
            disabled={page === 1}
            onClick={() => setPage((prev) => prev - 1)}
            className="rounded-full border border-border bg-card px-5 py-2.5 font-semibold text-foreground shadow-sm transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            Previous
          </button>

          <span className="text-sm font-medium text-muted-foreground">
            Page {page} of {totalPages}
          </span>

          <button
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => prev + 1)}
            className="rounded-full border border-border bg-card px-5 py-2.5 font-semibold text-foreground shadow-sm transition hover:bg-accent disabled:cursor-not-allowed disabled:opacity-40"
          >
            Next
          </button>
        </div>
      )}
    </>
  );
}