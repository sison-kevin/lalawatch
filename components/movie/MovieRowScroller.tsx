"use client";

import { ChevronLeft, ChevronRight } from "lucide-react";
import { useRef } from "react";

type MovieRowScrollerProps = {
  children: React.ReactNode;
};

export default function MovieRowScroller({
  children,
}: MovieRowScrollerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const scrollLeft = () => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: -850,
      behavior: "smooth",
    });
  };

  const scrollRight = () => {
    if (!scrollRef.current) return;

    scrollRef.current.scrollBy({
      left: 850,
      behavior: "smooth",
    });
  };

  return (
    <div className="group relative">

      {/* LEFT ARROW */}
      <button
        type="button"
        onClick={scrollLeft}
        className="absolute left-2 top-1/2 z-50 -translate-y-1/2 rounded-full border border-border bg-card/90 p-3 text-foreground opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-accent group-hover:opacity-100"
        aria-label="Scroll left"
      >
        <ChevronLeft size={28} />
      </button>

      {/* MOVIES */}
      <div
        ref={scrollRef}
        className="flex snap-x snap-mandatory gap-4 overflow-x-auto overscroll-x-contain pb-5 scrollbar-hide sm:gap-6"
      >
        {children}
      </div>

      {/* RIGHT ARROW */}
      <button
        type="button"
        onClick={scrollRight}
        className="absolute right-2 top-1/2 z-50 -translate-y-1/2 rounded-full border border-border bg-card/90 p-3 text-foreground opacity-0 shadow-lg backdrop-blur-md transition-all duration-300 hover:scale-110 hover:bg-accent group-hover:opacity-100"
        aria-label="Scroll right"
      >
        <ChevronRight size={28} />
      </button>

    </div>
  );
}