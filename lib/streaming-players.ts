export type StreamingMediaType = "movie" | "tv" | "anime";

export const STREAMING_PLAYERS = [
  { id: "vidarium", name: "Vidarium", mediaTypes: ["movie", "tv", "anime"] },
  { id: "vidy", name: "Vidy", mediaTypes: ["movie", "tv", "anime"] },
  { id: "cinezo", name: "Cinezo", mediaTypes: ["movie", "tv", "anime"] },
  { id: "vumeto", name: "Vumeto", mediaTypes: ["movie", "tv", "anime"] },
  { id: "videasy", name: "Videasy", mediaTypes: ["movie", "tv"] },
] as const;

export type StreamingPlayerId = (typeof STREAMING_PLAYERS)[number]["id"];

export function getStreamingPlayerId(
  value: string | undefined,
  mediaType: StreamingMediaType,
): StreamingPlayerId {
  const player = STREAMING_PLAYERS.find(
    (candidate) =>
      candidate.id === value &&
      candidate.mediaTypes.some(
        (supportedType) => supportedType === mediaType,
      ),
  );
  return player?.id ?? "vidarium";
}
