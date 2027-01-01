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

export type ContinueWatchingProgress = Pick<
  ContinueWatchingEntry,
  "currentTime" | "duration"
>;

function entrySuffix(entry: ContinueWatchingIdentity) {
  return [
    entry.mediaType,
    entry.mediaId,
    entry.seasonNumber ?? 1,
    entry.episodeNumber ?? 1,
  ].join(":");
}

export function getContinueWatchingProgress(
  entry: ContinueWatchingIdentity,
): ContinueWatchingProgress | null {
  try {
    const suffix = entrySuffix(entry);
    const currentTime = Number(
      window.localStorage.getItem(`${PROGRESS_KEY_PREFIX}${suffix}`),
    );
    if (!Number.isFinite(currentTime) || currentTime <= 0) return null;

    return {
      currentTime,
      duration: readMetadata(suffix)?.duration,
    };
  } catch (error) {
    console.error("Could not read playback progress:", error);
    return null;
  }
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

    entries.sort((first, second) => {
      const recentFirst = second.updatedAt - first.updatedAt;
      if (recentFirst !== 0) return recentFirst;

      const seasonDifference =
        (second.seasonNumber ?? 0) - (first.seasonNumber ?? 0);
      return (
        seasonDifference ||
        (second.episodeNumber ?? 0) - (first.episodeNumber ?? 0)
      );
    });

    const latestEntryByMedia = new Map<string, ContinueWatchingEntry>();
    for (const entry of entries) {
      const mediaKey = `${entry.mediaType}:${entry.mediaId}`;
      if (!latestEntryByMedia.has(mediaKey)) {
        latestEntryByMedia.set(mediaKey, entry);
      }
    }

    return [...latestEntryByMedia.values()];
  } catch (error) {
    console.error("Could not read continue-watching data:", error);
    return [];
  }
}
