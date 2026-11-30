"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Search } from "lucide-react";
import { usePathname } from "next/navigation";
import AnimeSearchButton from "@/components/anime/AnimeSearchButton";
import ThemeSwitcher from "@/components/layout/ThemeSwitcher";

const links = [
  { href: "/", label: "Home" },
  { href: "/movies", label: "Movies" },
  { href: "/tv-shows", label: "TV Shows" },
  { href: "/anime", label: "Anime" },
];

export default function Navbar() {
  const pathname = usePathname();
  const isAnimePage =
    pathname === "/anime" || pathname.startsWith("/anime/");

  if (pathname === "/my-comfort-show") return null;

  return (
    <header className="theme-surface sticky top-0 z-50 border-b border-border bg-card/90 text-foreground shadow-sm backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 max-w-[1440px] flex-wrap items-center justify-between gap-x-6 gap-y-3 px-4 py-3 sm:px-6 lg:px-10">
        <Link
          href="/"
          className="inline-flex items-center gap-2 font-heading text-[1.65rem] font-extrabold tracking-[-0.06em] text-primary transition-transform duration-300 hover:scale-[1.03] focus-visible:rounded-md focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
          aria-label="Lalawatch home"
        >
          <Image
            src="/lalawatch-icon.svg"
            alt=""
            width={36}
            height={36}
            priority
            className="shrink-0"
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
                className={`group relative flex-1 rounded-xl px-3 py-2 text-center text-sm font-semibold transition duration-200 hover:bg-card hover:text-primary hover:shadow-sm focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:flex-none sm:px-4 ${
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

        <div className="flex items-center gap-2 sm:gap-3">
          {isAnimePage ? (
            <AnimeSearchButton />
          ) : (
            <Link
              href="/search"
              aria-label="Search movies and TV shows"
              className="grid size-10 place-items-center rounded-full text-foreground/75 transition duration-200 hover:bg-accent hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
            >
              <Search size={19} strokeWidth={2.2} />
            </Link>
          )}
          <ThemeSwitcher />
          <Link
            href="/movies"
            className="inline-flex min-h-10 items-center gap-1.5 rounded-full bg-primary px-4 text-sm font-bold text-primary-foreground shadow-sm transition duration-200 hover:-translate-y-0.5 hover:opacity-90 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring sm:px-5"
          >
            Explore <ArrowUpRight size={15} />
          </Link>
        </div>
      </div>
    </header>
  );
}
