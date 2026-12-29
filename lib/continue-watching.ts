export type ContinueWatchingEntry = {
  mediaType: "movie" | "tv" | "anime";
  mediaId: number;
  title: string;
  backdropUrl: string | null;
  seasonNumber?: number;
  episodeNumber?: number;
  currentTime: number;
  duration?: number;
  updatedAt: number;
};

const PROGRESS_KEY_PREFIX = "lalawatch:progress:";
const METADATA_KEY_PREFIX = "lalawatch:progress-metadata:";
export const CONTINUE_WATCHING_EVENT = "lalawatch:continue-watching-change";

type ContinueWatchingIdentity = Pick<
  ContinueWatchingEntry,
  "mediaType" | "mediaId" | "seasonNumber" | "episodeNumber"
>;

function entrySuffix(entry: ContinueWatchingIdentity) {
  return [
    entry.mediaType,
    entry.mediaId,
    entry.seasonNumber ?? 1,
    entry.episodeNumber ?? 1,
  ].join(":");
}

function isMediaType(value: string): value is ContinueWatchingEntry["mediaType"] {
  return value === "movie" || value === "tv" || value === "anime";
}

function readMetadata(key: string) {
  const rawMetadata = window.localStorage.getItem(
    `${METADATA_KEY_PREFIX}${key}`,
  );
  if (!rawMetadata) return null;

  try {
    const metadata: unknown = JSON.parse(rawMetadata);
    if (!metadata || typeof metadata !== "object") return null;

    const entry = metadata as {
      title?: unknown;
      backdropUrl?: unknown;
      duration?: unknown;
      updatedAt?: unknown;
    };
    if (
      typeof entry.title !== "string" ||
      (typeof entry.backdropUrl !== "string" && entry.backdropUrl !== null) ||
      typeof entry.updatedAt !== "number" ||
      !Number.isFinite(entry.updatedAt)
    ) {
      return null;
    }

    return {
      title: entry.title,
      backdropUrl: entry.backdropUrl,
      duration:
        typeof entry.duration === "number" &&
        Number.isFinite(entry.duration) &&
        entry.duration > 0
          ? entry.duration
          : undefined,
      updatedAt: entry.updatedAt,
    };
  } catch (error) {
    console.error("Could not parse continue-watching metadata:", error);
    return null;
  }
}

function asRecord(value: unknown): Record<string, unknown> | null {
  return value !== null && typeof value === "object" && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : null;
}

function positiveInteger(value: unknown) {
  const parsed = Number(value);
  return Number.isSafeInteger(parsed) && parsed > 0 ? parsed : undefined;
}

function readProgress(value: unknown) {
  const progress = asRecord(value);
  if (!progress) return null;

  const watched = Number(progress.watched);
  const duration = Number(progress.duration);
  if (!Number.isFinite(watched) || watched < 0) return null;

  return {
    watched,
    duration: Number.isFinite(duration) && duration > 0 ? duration : undefined,
  };
}

function readLatestTVEpisode(history: Record<string, unknown>) {
  const showProgress = asRecord(history.show_progress);
  if (!showProgress) return null;

  const episodes = Object.values(showProgress)
    .map((value) => {
      const episode = asRecord(value);
      if (!episode) return null;

      const progress = readProgress(episode.progress);
      const seasonNumber = positiveInteger(episode.season);
      const episodeNumber = positiveInteger(episode.episode);
      const updatedAt = Number(episode.last_updated);
      if (!progress || !seasonNumber || !episodeNumber) return null;

      return {
        seasonNumber,
        episodeNumber,
        progress,
        updatedAt: Number.isFinite(updatedAt) ? updatedAt : 0,
      };
    })
    .filter((episode) => episode !== null);

  if (episodes.length === 0) return null;

  const lastSeason = positiveInteger(history.last_season_watched);
  const lastEpisode = positiveInteger(history.last_episode_watched);
  const lastWatched = episodes.find(
    (episode) =>
      episode.seasonNumber === lastSeason &&
      episode.episodeNumber === lastEpisode,
  );
  return (
    lastWatched ??
    episodes.sort((first, second) => second.updatedAt - first.updatedAt)[0]
  );
}

export function saveContinueWatchingEntry(entry: ContinueWatchingEntry) {
  try {
    const suffix = entrySuffix(entry);
    const savedMetadata = readMetadata(suffix);
    window.localStorage.setItem(
      `${PROGRESS_KEY_PREFIX}${suffix}`,
      String(entry.currentTime),
    );
    window.localStorage.setItem(
      `${METADATA_KEY_PREFIX}${suffix}`,
      JSON.stringify({
        title: entry.title,
        backdropUrl: entry.backdropUrl ?? savedMetadata?.backdropUrl ?? null,
        duration: entry.duration ?? savedMetadata?.duration,
        updatedAt: entry.updatedAt,
      }),
    );
    window.dispatchEvent(new Event(CONTINUE_WATCHING_EVENT));
  } catch (error) {
    console.error("Could not save continue-watching metadata:", error);
  }
}

export function syncVidyMediaHistory(serializedHistory: string) {
  let history: Record<string, unknown>;
  try {
    const parsed: unknown = JSON.parse(serializedHistory);
    const record = asRecord(parsed);
    if (!record) {
      console.error("Vidy media history is not an object.");
      return;
    }
    history = record;
  } catch (error) {
    console.error("Could not parse Vidy media history:", error);
    return;
  }

  for (const value of Object.values(history)) {
    const media = asRecord(value);
    if (!media) continue;

    const mediaType = media.mediaType;
    const mediaId = positiveInteger(media.id);
    if (
      (mediaType !== "movie" && mediaType !== "tv" && mediaType !== "anime") ||
      !mediaId
    ) {
      continue;
    }

    const episode = mediaType === "tv" ? readLatestTVEpisode(media) : null;
    const progress =
      mediaType === "tv" ? episode?.progress : readProgress(media.progress);
    if (!progress) continue;

    const seasonNumber = episode?.seasonNumber ?? 1;
    const episodeNumber =
      episode?.episodeNumber ??
      positiveInteger(media.last_episode_watched) ??
      1;
    const entry: ContinueWatchingEntry = {
      mediaType,
      mediaId,
      title:
        typeof media.title === "string" && media.title.trim()
          ? media.title
          : `${mediaType.toUpperCase()} ${mediaId}`,
      backdropUrl:
        typeof media.background === "string" && media.background
          ? media.background
          : null,
      ...(mediaType === "tv" ? { seasonNumber, episodeNumber } : {}),
      ...(mediaType === "anime" ? { episodeNumber } : {}),
      currentTime: Math.max(progress.watched, 1),
      duration: progress.duration,
      updatedAt: Date.now(),
    };
    const suffix = entrySuffix(entry);

    try {
      const savedProgress = Number(
        window.localStorage.getItem(`${PROGRESS_KEY_PREFIX}${suffix}`),
      );
      const metadata = readMetadata(suffix);
      if (
        progress.duration !== undefined &&
        progress.watched >= progress.duration
      ) {
        if (Number.isFinite(savedProgress) || metadata) {
          removeContinueWatchingEntry(entry);
        }
        continue;
      }

      const currentTime =
        Number.isFinite(savedProgress) && savedProgress > 0
          ? Math.max(savedProgress, progress.watched)
          : Math.max(progress.watched, 1);
      if (
        !Number.isFinite(savedProgress) ||
        !metadata ||
        (progress.duration !== undefined &&
          metadata.duration !== progress.duration) ||
        Math.abs(currentTime - savedProgress) >= 10
      ) {
        saveContinueWatchingEntry({
          ...entry,
          currentTime,
          updatedAt:
            currentTime > savedProgress || !metadata
              ? Date.now()
              : metadata.updatedAt,
        });
      }
    } catch (error) {
      console.error("Could not sync Vidy media history:", error);
    }
  }
}

export function removeContinueWatchingEntry(entry: ContinueWatchingIdentity) {
  try {
    const suffix = entrySuffix(entry);
    window.localStorage.removeItem(`${PROGRESS_KEY_PREFIX}${suffix}`);
    window.localStorage.removeItem(`${METADATA_KEY_PREFIX}${suffix}`);
    window.dispatchEvent(new Event(CONTINUE_WATCHING_EVENT));
  } catch (error) {
    console.error("Could not remove continue-watching data:", error);
  }
}

export function getContinueWatchingEntries() {
  try {
    const entries: ContinueWatchingEntry[] = [];

    for (let index = 0; index < window.localStorage.length; index += 1) {
      const storageKey = window.localStorage.key(index);
      if (!storageKey?.startsWith(PROGRESS_KEY_PREFIX)) continue;

      const suffix = storageKey.slice(PROGRESS_KEY_PREFIX.length);
      const [mediaType, mediaIdValue, seasonValue, episodeValue] =
        suffix.split(":");
      const mediaId = Number(mediaIdValue);
      const seasonNumber = Number(seasonValue);
      const episodeNumber = Number(episodeValue);
      const currentTime = Number(window.localStorage.getItem(storageKey));
      if (
        !mediaType ||
        !isMediaType(mediaType) ||
        !Number.isSafeInteger(mediaId) ||
        mediaId <= 0 ||
        !Number.isSafeInteger(seasonNumber) ||
        seasonNumber <= 0 ||
        !Number.isSafeInteger(episodeNumber) ||
        episodeNumber <= 0 ||
        !Number.isFinite(currentTime) ||
        currentTime <= 0
      ) {
        continue;
      }

      const metadata = readMetadata(suffix);
      entries.push({
        mediaType,
        mediaId,
        title: metadata?.title ?? `${mediaType.toUpperCase()} ${mediaId}`,
        backdropUrl: metadata?.backdropUrl ?? null,
        ...(mediaType === "tv" ? { seasonNumber, episodeNumber } : {}),
        ...(mediaType === "anime" ? { episodeNumber } : {}),
        currentTime,
        duration: metadata?.duration,
        updatedAt: metadata?.updatedAt ?? 0,
      });
    }

    return entries.sort((first, second) => second.updatedAt - first.updatedAt);
  } catch (error) {
    console.error("Could not read continue-watching data:", error);
    return [];
  }
}
