import SearchBar from "@/components/search/SearchBar";

export default function SearchPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-background">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[34rem] overflow-hidden"
      >
        <div className="search-orb-drift absolute -left-32 -top-44 size-[30rem] rounded-full bg-primary/10 blur-[100px]" />
        <div className="search-orb-drift absolute -right-36 top-12 size-[26rem] rounded-full bg-primary/10 blur-[100px] [animation-delay:-6s]" />
      </div>

      <div className="relative mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-8 sm:pt-16 lg:pt-20">
        <section className="search-content-enter mx-auto max-w-4xl text-center">
          <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-2 text-xs font-bold uppercase tracking-[0.16em] text-primary shadow-sm">
            <span className="size-1.5 rounded-full bg-primary" />
            Find your next favorite
          </div>
          <h1 className="text-4xl font-extrabold leading-tight tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            What are you in the mood for
            <span className="text-primary">?</span>
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-base leading-7 text-muted-foreground sm:text-lg">
            Discover movies and shows worth adding to your watchlist.
          </p>
          <SearchBar />
        </section>
      </div>
    </main>
  );
}