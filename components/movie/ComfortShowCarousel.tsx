"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  Heart,
  Play,
  Shuffle,
  Sparkles,
  Star,
} from "lucide-react";
import type { TMDBPopularTitle } from "@/lib/tmdb";

type ComfortShowCarouselProps = {
  shows: TMDBPopularTitle[];
};

type ArtworkLoadState = "loaded" | "error";

function playShuffleSound() {
  const AudioContextConstructor = window.AudioContext;
  if (!AudioContextConstructor) return;

  const audioContext = new AudioContextConstructor();
  const now = audioContext.currentTime;
  const duration = 0.36;
  const noiseBuffer = audioContext.createBuffer(
    1,
    Math.floor(audioContext.sampleRate * duration),
    audioContext.sampleRate,
  );
  const noiseSamples = noiseBuffer.getChannelData(0);

  for (let index = 0; index < noiseSamples.length; index += 1) {
    noiseSamples[index] = Math.random() * 2 - 1;
  }

  const noise = audioContext.createBufferSource();
  const filter = audioContext.createBiquadFilter();
  const noiseGain = audioContext.createGain();
  noise.buffer = noiseBuffer;
  filter.type = "bandpass";
  filter.frequency.setValueAtTime(1800, now);
  filter.frequency.exponentialRampToValueAtTime(700, now + duration);
  filter.Q.value = 0.7;
  noiseGain.gain.setValueAtTime(0.0001, now);
  noiseGain.gain.exponentialRampToValueAtTime(0.035, now + 0.04);
  noiseGain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
  noise.connect(filter);
  filter.connect(noiseGain);
  noiseGain.connect(audioContext.destination);
  noise.onended = () => {
    void audioContext.close();
  };
  noise.start(now);
  noise.stop(now + duration);

  const chime = audioContext.createOscillator();
  const chimeGain = audioContext.createGain();
  chime.type = "sine";
  chime.frequency.setValueAtTime(660, now + 0.11);
  chime.frequency.exponentialRampToValueAtTime(990, now + 0.27);
  chimeGain.gain.setValueAtTime(0.0001, now + 0.11);
  chimeGain.gain.exponentialRampToValueAtTime(0.018, now + 0.14);
  chimeGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
  chime.connect(chimeGain);
  chimeGain.connect(audioContext.destination);
  chime.start(now + 0.11);
  chime.stop(now + 0.29);
}

export default function ComfortShowCarousel({
  shows,
}: ComfortShowCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const [favorites, setFavorites] = useState<number[]>([]);
  const [shuffling, setShuffling] = useState(false);
  const [artworkStates, setArtworkStates] = useState<
    Record<number, ArtworkLoadState>
  >({});
  const trackRef = useRef<HTMLDivElement>(null);
  const shuffleTimeout = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const track = trackRef.current;
    const activeCard = track?.querySelector<HTMLElement>(
      `[data-show-index="${activeIndex}"]`,
    );

    if (!track || !activeCard) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    const left =
      activeCard.offsetLeft - (track.clientWidth - activeCard.offsetWidth) / 2;

    track.scrollTo({
      left,
      behavior: reducedMotion ? "auto" : "smooth",
    });
  }, [activeIndex, shows.length]);

  useEffect(
    () => () => {
      if (shuffleTimeout.current) clearTimeout(shuffleTimeout.current);
    },
    [],
  );

  function moveFeatured(direction: -1 | 1) {
    setActiveIndex((current) => (current + direction + shows.length) % shows.length);
  }

  function surpriseMe() {
    if (shows.length < 2) return;

    playShuffleSound();

    let nextIndex = activeIndex;
    while (nextIndex === activeIndex) {
      nextIndex = Math.floor(Math.random() * shows.length);
    }

    setShuffling(true);
    setActiveIndex(nextIndex);
    if (shuffleTimeout.current) clearTimeout(shuffleTimeout.current);
    shuffleTimeout.current = setTimeout(() => setShuffling(false), 550);
  }

  function toggleFavorite(id: number) {
    setFavorites((current) =>
      current.includes(id)
        ? current.filter((favoriteId) => favoriteId !== id)
        : [...current, id],
    );
  }

  return (
    <section
      aria-labelledby="comfort-show-title"
      className="comfort-section mb-12"
    >
      <span className="comfort-decoration comfort-decoration-star" aria-hidden="true">
        ✦
      </span>
      <span className="comfort-decoration comfort-decoration-heart" aria-hidden="true">
        ♥
      </span>

      <div className="comfort-heading">
        <div className="comfort-title-wrap">
          <span className="comfort-title-sticker" aria-hidden="true">
            ✿
          </span>
          <div>
            <p className="comfort-page-eyebrow comfort-home-eyebrow">
              <Heart size={13} fill="currentColor" aria-hidden="true" />
              Your personal cozy corner
            </p>
            <h2 id="comfort-show-title" className="comfort-title">
              My Comfort Shows
            </h2>
            <p className="comfort-subtitle">
              Familiar favorites for slow days and cozy nights.
            </p>
          </div>
        </div>
        <div className="comfort-heading-actions">
          <span className="comfort-count-chip">
            <Heart size={13} fill="currentColor" aria-hidden="true" />
            {shows.length} {shows.length === 1 ? "pick" : "picks"}
          </span>
          <Link href="/my-comfort-show" className="comfort-view-more">
            View more <ArrowRight size={15} aria-hidden="true" />
          </Link>
        </div>
      </div>

      {shows.length === 0 ? (
        <div className="comfort-empty">
          <span aria-hidden="true">☁️</span>
          <p>Your cozy corner is taking a little nap.</p>
          <span>Check back soon for comfort-show favorites!</span>
        </div>
      ) : (
        <div className="comfort-carousel">
          <button
            type="button"
            className="comfort-arrow comfort-arrow-left"
            onClick={() => moveFeatured(-1)}
            aria-label="Feature previous comfort show"
          >
            <ChevronLeft size={20} aria-hidden="true" />
          </button>

          <div ref={trackRef} className="comfort-track">
            {shows.map((show, index) => {
              const isFeatured = index === activeIndex;
              const isFavorite = favorites.includes(show.id);
              const title = show.name || show.title || "Untitled";
              const imagePath = show.backdrop_path || show.poster_path;
              const artworkState = artworkStates[show.id];
              const year = show.first_air_date?.slice(0, 4) || "TV";
              const category = show.genres?.[0]?.name || "TV Series";

              return (
                <article
                  key={show.id}
                  data-show-index={index}
                  className={`comfort-card${isFeatured ? " is-featured" : ""}`}
                >
                  <Link
                    href={`/tv-shows/${show.id}`}
                    className="comfort-card-link"
                    aria-label={`Watch ${title}`}
                  >
                    <div
                      className="comfort-artwork"
                      aria-busy={Boolean(imagePath) && artworkState === undefined}
                    >
                      {imagePath && artworkState !== "error" && (
                        <>
                          <Image
                            src={`https://image.tmdb.org/t/p/w780${imagePath}`}
                            alt=""
                            fill
                            sizes="(max-width: 640px) 72vw, (max-width: 1024px) 34vw, 300px"
                            className={`comfort-artwork-image${artworkState === "loaded" ? " is-loaded" : ""}`}
                            onLoad={() =>
                              setArtworkStates((current) => ({
                                ...current,
                                [show.id]: "loaded",
                              }))
                            }
                            onError={() =>
                              setArtworkStates((current) => ({
                                ...current,
                                [show.id]: "error",
                              }))
                            }
                          />
                          {artworkState !== "loaded" && (
                            <div
                              className="comfort-artwork-loading"
                              aria-hidden="true"
                            />
                          )}
                        </>
                      )}
                      {(!imagePath || artworkState === "error") && (
                        <div className="comfort-artwork-empty" aria-hidden="true">
                          <span>☁</span>
                          <span>♡</span>
                          <span>✦</span>
                        </div>
                      )}
                      <div className="comfort-artwork-shade" />
                      {isFeatured && (
                        <span className="comfort-pick">
                          <Sparkles size={12} fill="currentColor" aria-hidden="true" />
                          Top pick
                        </span>
                      )}
                      {isFeatured && (
                        <span className="comfort-float-sparkle" aria-hidden="true">
                          ✦
                        </span>
                      )}
                      <div className="comfort-card-copy">
                        <h3>{title}</h3>
                        <div className="comfort-pills">
                          {typeof show.vote_average === "number" &&
                            show.vote_average > 0 && (
                              <span className="comfort-pill comfort-rating">
                                <Star size={11} fill="currentColor" aria-hidden="true" />
                                {show.vote_average.toFixed(1)}
                              </span>
                            )}
                          <span className="comfort-pill">{year}</span>
                          <span className="comfort-pill comfort-category">
                            {category}
                          </span>
                        </div>
                        {isFeatured && show.overview && (
                          <p className="comfort-overview">{show.overview}</p>
                        )}
                      </div>
                      <span className="comfort-play" aria-hidden="true">
                        <Play size={17} fill="currentColor" />
                      </span>
                    </div>
                  </Link>
                  <button
                    type="button"
                    className={`comfort-favorite${isFavorite ? " is-favorite" : ""}`}
                    onClick={() => toggleFavorite(show.id)}
                    aria-label={
                      isFavorite
                        ? `Remove ${title} from favorites`
                        : `Add ${title} to favorites`
                    }
                    aria-pressed={isFavorite}
                  >
                    <Heart
                      size={17}
                      fill={isFavorite ? "currentColor" : "none"}
                      aria-hidden="true"
                    />
                  </button>
                </article>
              );
            })}
          </div>

          <button
            type="button"
            className="comfort-arrow comfort-arrow-right"
            onClick={() => moveFeatured(1)}
            aria-label="Feature next comfort show"
          >
            <ChevronRight size={20} aria-hidden="true" />
          </button>
        </div>
      )}

      {shows.length > 0 && (
        <div className="comfort-dots" aria-label="Choose a featured show">
          {shows.slice(0, Math.min(shows.length, 8)).map((show, index) => (
            <button
              key={show.id}
              type="button"
              onClick={() => setActiveIndex(index)}
              className={index === activeIndex ? "is-active" : ""}
              aria-label={`Feature ${show.name || show.title || "show"}`}
              aria-current={index === activeIndex ? "true" : undefined}
            />
          ))}
        </div>
      )}

      <div className="comfort-break-banner">
        <span className="comfort-mascot" aria-hidden="true">
          🧸
        </span>
        <div className="comfort-break-copy">
          <strong>Take a break and enjoy! <span aria-hidden="true">♡</span></strong>
          <span>We picked these shows just for your comfort time.</span>
        </div>
        <button
          type="button"
          className={`comfort-surprise${shuffling ? " is-shuffling" : ""}`}
          onClick={surpriseMe}
          disabled={shows.length < 2}
        >
          <Shuffle size={15} aria-hidden="true" />
          Surprise Me
        </button>
      </div>
    </section>
  );
}
