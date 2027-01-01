"use client";

import {
  createContext,
  useContext,
  useState,
  type ReactNode,
} from "react";
import PlayerSelector from "@/components/player/PlayerSelector";
import type {
  StreamingMediaType,
  StreamingPlayerId,
} from "@/lib/streaming-players";

type PlayerSelection = {
  provider: StreamingPlayerId;
  setProvider: (provider: StreamingPlayerId) => void;
};

const PlayerSelectionContext = createContext<PlayerSelection | null>(null);

export function PlayerSelectionProvider({
  children,
}: {
  children: ReactNode;
}) {
  const [provider, setProvider] = useState<StreamingPlayerId>("vidarium");

  return (
    <PlayerSelectionContext.Provider value={{ provider, setProvider }}>
      {children}
    </PlayerSelectionContext.Provider>
  );
}

export function usePlayerSelection() {
  return useContext(PlayerSelectionContext);
}

export function PlayerSelectionControl({
  mediaType,
}: {
  mediaType: StreamingMediaType;
}) {
  const selection = usePlayerSelection();
  if (!selection) return null;

  return (
    <PlayerSelector
      mediaType={mediaType}
      value={selection.provider}
      onChange={selection.setProvider}
    />
  );
}
