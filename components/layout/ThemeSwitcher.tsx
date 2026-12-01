"use client";

import { Check, Palette } from "lucide-react";
import {
  useEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";

const themes = [
  { id: "sage", label: "Sage green", color: "bg-[#8eaa91]" },
  { id: "dark", label: "Night garden", color: "bg-[#090b0a]" },
  { id: "brown", label: "Cozy cocoa", color: "bg-[#a77b5c]" },
  {
    id: "glass",
    label: "Glass dream",
    color: "bg-gradient-to-br from-black via-gray-600 to-gray-300",
  },
  { id: "pink", label: "Sweet pink", color: "bg-[#e998b3]" },
  { id: "lavender", label: "Lavender cloud", color: "bg-[#a99ad2]" },
] as const;

type ThemeName = (typeof themes)[number]["id"];

let activeTheme: ThemeName = "sage";
const themeListeners = new Set<() => void>();

function isThemeName(value: string | null): value is ThemeName {
  return themes.some((theme) => theme.id === value);
}

function getThemeSnapshot(): ThemeName {
  try {
    const savedTheme = window.localStorage.getItem("lalawatch-theme");
    if (isThemeName(savedTheme)) {
      return savedTheme;
    }
  } catch (error) {
    console.error("Could not load the saved Lalawatch theme:", error);
  }

  return activeTheme;
}

function getServerThemeSnapshot(): ThemeName {
  return "sage";
}

function subscribeToTheme(listener: () => void) {
  themeListeners.add(listener);
  return () => themeListeners.delete(listener);
}

function saveTheme(theme: ThemeName) {
  activeTheme = theme;

  try {
    window.localStorage.setItem("lalawatch-theme", theme);
  } catch (error) {
    console.error("Could not save the Lalawatch theme:", error);
  }

  themeListeners.forEach((listener) => listener());
}

export default function ThemeSwitcher() {
  const selectedTheme = useSyncExternalStore(
    subscribeToTheme,
    getThemeSnapshot,
    getServerThemeSnapshot,
  );
  const [isOpen, setIsOpen] = useState(false);
  const switcherRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    document.documentElement.dataset.theme = selectedTheme;
  }, [selectedTheme]);

  useEffect(() => {
    if (!isOpen) return;

    function handlePointerDown(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !switcherRef.current?.contains(event.target)
      ) {
        setIsOpen(false);
      }
    }

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setIsOpen(false);
    }

    document.addEventListener("pointerdown", handlePointerDown);
    document.addEventListener("keydown", handleKeyDown);
    return () => {
      document.removeEventListener("pointerdown", handlePointerDown);
      document.removeEventListener("keydown", handleKeyDown);
    };
  }, [isOpen]);

  return (
    <div ref={switcherRef} className="relative">
      <button
        type="button"
        aria-label="Choose a Lalawatch theme"
        aria-expanded={isOpen}
        aria-controls="lalawatch-theme-menu"
        onClick={() => setIsOpen((open) => !open)}
        className="inline-flex size-9 items-center justify-center gap-2 rounded-full text-foreground/75 transition hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-10 sm:w-auto sm:px-3"
      >
        <Palette size={19} />
        <span className="hidden text-sm font-semibold sm:inline">Theme</span>
      </button>

      {isOpen && (
        <div
          id="lalawatch-theme-menu"
          aria-label="Choose a color theme"
          className="theme-surface fixed right-4 top-[6.5rem] z-[60] w-[min(20rem,calc(100vw-2rem))] rounded-3xl border border-border bg-popover p-4 text-popover-foreground shadow-[0_24px_70px_-28px_rgba(20,30,25,0.35)] md:top-[4.75rem]"
        >
          <div className="mb-3 px-1">
            <p className="font-bold">Pick your mood</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              Your theme is saved on this device.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            {themes.map((theme) => {
              const isSelected = selectedTheme === theme.id;

              return (
                <button
                  key={theme.id}
                  type="button"
                  aria-pressed={isSelected}
                  onClick={() => {
                    saveTheme(theme.id);
                    setIsOpen(false);
                  }}
                  className={`flex min-h-11 items-center gap-2 rounded-2xl border px-3 py-2 text-left text-xs font-semibold transition sm:text-sm ${
                    isSelected
                      ? "border-primary bg-accent text-accent-foreground"
                      : "border-border bg-card/70 text-foreground hover:bg-accent/70"
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`grid size-5 shrink-0 place-items-center rounded-full ${theme.color}`}
                  >
                    {isSelected && <Check size={13} className="text-white" />}
                  </span>
                  {theme.label}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
