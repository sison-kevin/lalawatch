"use client";

import { useEffect, useRef, useState } from "react";
import { Check, ChevronDown, Play } from "lucide-react";
import {
  STREAMING_PLAYERS,
  type StreamingMediaType,
  type StreamingPlayerId,
} from "@/lib/streaming-players";

type PlayerSelectorProps = {
  value: StreamingPlayerId;
  onChange: (provider: StreamingPlayerId) => void;
  mediaType: StreamingMediaType;
  variant?: "surface" | "dark";
};

export default function PlayerSelector({
  value,
  onChange,
  mediaType,
  variant = "surface",
}: PlayerSelectorProps) {
  const [open, setOpen] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const selectedPlayer = STREAMING_PLAYERS.find(
    (player) => player.id === value,
  );
  const availablePlayers = STREAMING_PLAYERS.filter((player) =>
    player.mediaTypes.some((supportedType) => supportedType === mediaType),
  );
  const isDark = variant === "dark";

  useEffect(() => {
    if (!open) return;

    function closeOnOutsideClick(event: MouseEvent) {
      if (
        containerRef.current &&
        !containerRef.current.contains(event.target as Node)
      ) {
        setOpen(false);
      }
    }

    function closeOnEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpen(false);
        triggerRef.current?.focus();
      }
    }

    document.addEventListener("mousedown", closeOnOutsideClick);
    document.addEventListener("keydown", closeOnEscape);
    return () => {
      document.removeEventListener("mousedown", closeOnOutsideClick);
      document.removeEventListener("keydown", closeOnEscape);
    };
  }, [open]);

  function choosePlayer(player: StreamingPlayerId) {
    onChange(player);
    setOpen(false);
    triggerRef.current?.focus();
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        ref={triggerRef}
        type="button"
        aria-label={`Select streaming player. Current player: ${selectedPlayer?.name ?? value}`}
        aria-haspopup="menu"
        aria-expanded={open}
        onClick={() => setOpen((isOpen) => !isOpen)}
        className={`inline-flex min-h-10 items-center gap-2 rounded-full border px-3 py-2 text-sm shadow-sm transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-primary ${
          isDark
            ? "border-white/15 bg-black/55 text-white hover:bg-white/10"
            : "theme-surface border-border bg-card text-foreground hover:bg-accent"
        }`}
      >
        <span className={isDark ? "text-zinc-400" : "hidden text-muted-foreground sm:inline"}>
          Player
        </span>
        <span className="font-semibold">{selectedPlayer?.name ?? value}</span>
        <ChevronDown
          size={15}
          aria-hidden="true"
          className={`transition-transform ${open ? "rotate-180" : ""}`}
        />
      </button>

      {open && (
        <div
          role="menu"
          aria-label="Choose a streaming player"
          className={`absolute top-full z-[120] mt-2 w-56 max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border p-1.5 shadow-2xl backdrop-blur-xl ${
            isDark
              ? "right-0 border-white/10 bg-zinc-950/95 text-zinc-100"
              : "left-0 theme-surface border-border bg-popover text-popover-foreground"
          }`}
        >
          <p
            className={`px-3 pb-2 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] ${
              isDark ? "text-zinc-500" : "text-muted-foreground"
            }`}
          >
            Switch player
          </p>
          {availablePlayers.map((player) => {
            const isSelected = player.id === value;
            return (
              <button
                key={player.id}
                type="button"
                role="menuitemradio"
                aria-checked={isSelected}
                onClick={() => choosePlayer(player.id)}
                className={`flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-left transition ${
                  isSelected
                    ? isDark
                      ? "bg-white/10 text-white"
                      : "bg-accent text-accent-foreground"
                    : isDark
                      ? "text-zinc-300 hover:bg-white/5 hover:text-white"
                      : "text-foreground hover:bg-accent/70"
                }`}
              >
                <span
                  className={`grid size-8 shrink-0 place-items-center rounded-lg ${
                    isSelected
                      ? isDark
                        ? "bg-white/15 text-white"
                        : "bg-background text-primary"
                      : isDark
                        ? "bg-white/5 text-zinc-400"
                        : "bg-background/80 text-muted-foreground"
                  }`}
                >
                  <Play size={14} fill="currentColor" aria-hidden="true" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-sm font-semibold">
                    {player.name}
                  </span>
                  <span
                    className={`block text-xs ${
                      isDark ? "text-zinc-500" : "text-muted-foreground"
                    }`}
                  >
                    {isSelected ? "Currently selected" : "Switch to this player"}
                  </span>
                </span>
                {isSelected && (
                  <Check
                    size={16}
                    className={isDark ? "text-white" : "text-primary"}
                    aria-hidden="true"
                  />
                )}
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
