"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import type { CSSProperties } from "react";
import AnimeSearchButton from "@/components/anime/AnimeSearchButton";
import ThemeSwitcher from "@/components/layout/ThemeSwitcher";
import { getStreamingService } from "@/lib/streaming-services";
import { getStudio } from "@/lib/studios";

const links = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/tv-shows", label: "TV Shows" },
  { href: "/korean-dramas", label: "K-Dramas" },
  { href: "/anime", label: "Anime" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isAnimePage =
    pathname === "/anime" || pathname.startsWith("/anime/");
  const service = pathname.startsWith("/services/")
    ? getStreamingService(pathname.split("/")[2] ?? "")
    : undefined;
  const studio = pathname.startsWith("/studios/")
    ? getStudio(pathname.split("/")[2] ?? "")
    : undefined;
  const studioThemeStyle: (CSSProperties & {
    "--studio-accent": string;
  }) | undefined = studio
    ? { "--studio-accent": studio.accentColor }
    : undefined;

  if (pathname === "/my-comfort-show") return null;

  return (
    <header
      data-service={service?.slug}
      data-studio={studio?.slug}
      className={`theme-surface sticky top-0 z-50 border-b border-border bg-card/90 text-foreground shadow-sm backdrop-blur-xl ${
        service ? "service-theme" : studio ? "studio-theme" : ""
      }`}
      style={studioThemeStyle}
    >
      <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-3 gap-y-2 px-3 py-2 sm:gap-x-6 sm:gap-y-3 sm:px-6 sm:py-3 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 font-heading text-[1.4rem] font-extrabold tracking-[-0.06em] text-primary transition-transform duration-300 hover:scale-[1.03] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring sm:gap-2 sm:text-[1.65rem]"
          aria-label="Lalawatch home"
        >
          <Image
            src="/lalawatch-icon.svg"
            alt=""
            width={36}
            height={36}
            priority
            className="size-8 shrink-0 sm:size-9"
          />
          <span>
            Lalawatch<span className="text-primary/55">.</span>
          </span>
        </Link>

        <nav
          aria-label="Main navigation"
          className="order-3 flex w-full items-center gap-1 rounded-2xl bg-secondary/60 p-1 sm:w-auto sm:gap-2 md:order-0 md:bg-transparent md:p-0"
        >
          {links.map(({ href, label }) => {
            const isActive =
              href === "/"
                ? pathname === "/"
                : pathname === href || pathname.startsWith(`${href}/`);

            return (
              <Link
                key={href}
                href={href}
                aria-current={isActive ? "page" : undefined}
                className={`group relative flex-1 whitespace-nowrap rounded-xl px-2 py-2 text-center text-xs font-semibold transition duration-200 hover:bg-card hover:text-primary hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-none sm:px-4 sm:text-sm ${
                  isActive
                    ? "bg-card text-primary shadow-sm"
                    : "text-muted-foreground"
                }`}
              >
                {label}
                <span
                  aria-hidden="true"
                  className={`pointer-events-none absolute bottom-1 left-4 right-4 h-0.5 rounded-full bg-primary transition-transform duration-200 ${
                    isActive
                      ? "scale-x-100"
                      : "scale-x-0 group-hover:scale-x-75"
                  }`}
                />
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-1 sm:gap-3">
          {isAnimePage ? (
            <AnimeSearchButton />
          ) : (
            <Link
              href="/search"
              aria-label="Search movies and TV shows"
              onClick={() => {
                window.sessionStorage.setItem("lalawatch:focus-search", "true");
                window.dispatchEvent(new Event("lalawatch:focus-search"));
              }}
              className="grid size-9 place-items-center rounded-full text-foreground/75 transition duration-200 hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-10"
            >
              <Search size={19} strokeWidth={2.2} />
            </Link>
          )}
          <ThemeSwitcher />
          <Link
            href="/movies"
            className="inline-flex size-9 items-center justify-center rounded-full bg-primary text-sm font-bold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:size-auto sm:min-h-10 sm:gap-1.5 sm:px-5"
          >
            <span className="sr-only sm:not-sr-only">Explore</span>
            <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </header>
  );
}
