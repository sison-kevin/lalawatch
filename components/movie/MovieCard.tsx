"use client";

import { Volume2, VolumeX, Star } from "lucide-react";
import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";

type Movie = {
  id: number;
  title?: string;
  name?: string;
  backdrop_path: string;
  poster_path?: string;
  vote_average: number;
  release_date?: string;
  first_air_date?: string;
};

type MovieCardProps = {
  movie: Movie;
  trailerKey?: string | null;
};

export default function MovieCard({
  movie,
  trailerKey,
}: MovieCardProps) {
  const [hovered, setHovered] = useState(false);
  const [showTrailer, setShowTrailer] = useState(false);
  const [muted, setMuted] = useState(true);

  const title = movie.title || movie.name || "Untitled";

  const year =
    movie.release_date?.split("-")[0] ||
    movie.first_air_date?.split("-")[0] ||
    "N/A";

  const type = movie.title ? "Movie" : "TV Show";

  useEffect(() => {
    let timer: NodeJS.Timeout;

    if (hovered && trailerKey) {
      timer = setTimeout(() => {
        setShowTrailer(true);
        setMuted(true);
      }, 3000);
    } else {
      setShowTrailer(false);
      setMuted(true);
    }

    return () => {
      if (timer) clearTimeout(timer);
    };
  }, [hovered, trailerKey]);

  return (
    <Link
      href={
        movie.title
          ? `/movies/${movie.id}`
          : `/tv-shows/${movie.id}`
      }
    >
      <div
        className="group min-w-[260px] max-w-[400px] cursor-pointer
          transition-all duration-300 ease-out
          hover:-translate-y-1 hover:z-20
          sm:min-w-[320px]"
        onMouseEnter={() => setHovered(true)}
        onMouseLeave={() => {
          setHovered(false);
          setShowTrailer(false);
          setMuted(true);
        }}
      >
        {/* VIDEO / IMAGE */}
        <div className="theme-surface relative aspect-video overflow-hidden rounded-[1.35rem] border border-border bg-secondary shadow-[0_12px_30px_-22px_rgba(20,30,25,0.25)] transition-shadow duration-300 group-hover:shadow-[0_20px_40px_-24px_rgba(20,30,25,0.4)]">

          {/* BACKDROP */}
          <Image
            src={`https://image.tmdb.org/t/p/w780${movie.backdrop_path}`}
            alt={title}
            fill
            sizes="400px"
            className={`object-cover transition-opacity duration-500 ${
              showTrailer ? "opacity-0" : "opacity-100"
            }`}
          />

          {/* YOUTUBE TRAILER */}
          {showTrailer && trailerKey && (
            <iframe
              key={`${trailerKey}-${muted}`}
              className="pointer-events-none absolute inset-0 h-full w-full scale-[1.25]"
              src={`https://www.youtube.com/embed/${trailerKey}?autoplay=1&mute=${
                muted ? 1 : 0
              }&controls=0&loop=1&playlist=${trailerKey}&playsinline=1&rel=0&modestbranding=1&iv_load_policy=3&disablekb=1`}
              allow="autoplay; encrypted-media"
              title={`${title} trailer`}
            />
          )}

          {/* OVERLAY */}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />

          {/* CUSTOM MUTE BUTTON */}
          {showTrailer && trailerKey && (
            <button
              type="button"
              onClick={(e) => {
                e.preventDefault();
                e.stopPropagation();

                setMuted((current) => !current);
              }}
              className="absolute bottom-4 right-4 z-30 flex h-10 w-10 items-center justify-center rounded-full border border-white/20 bg-black/70 text-white backdrop-blur-md transition-all duration-200 hover:scale-110 hover:bg-black/90"
              aria-label={muted ? "Unmute trailer" : "Mute trailer"}
            >
              {muted ? (
                <VolumeX size={19} />
              ) : (
                <Volume2 size={19} />
              )}
            </button>
          )}
        </div>

        {/* INFO */}
        <div className="mt-4">
          <h3 className="line-clamp-1 text-lg font-bold text-foreground transition-colors group-hover:text-primary sm:text-xl">
            {title}
          </h3>

          <div className="mt-2 flex items-center gap-2 text-xs text-muted-foreground sm:gap-3 sm:text-sm">

            <span className="flex items-center gap-1 font-bold text-primary">
              <Star
                size={14}
                fill="currentColor"
              />

              {movie.vote_average.toFixed(1)}
            </span>

            <span>•</span>

            <span>{year}</span>

            <span>•</span>

            <span>{type}</span>

          </div>
        </div>
      </div>
    </Link>
  );
}