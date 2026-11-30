import SearchBar from "@/components/search/SearchBar";

export default function SearchPage() {
  return (
    <main className="min-h-screen bg-background">

      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-8 sm:py-14">

        <p className="mb-3 text-sm font-bold uppercase tracking-[0.18em] text-primary">
          Find your next favorite
        </p>
        <h1 className="mb-8 text-4xl font-extrabold tracking-tight text-foreground sm:text-5xl">
          A little something to watch
        </h1>

        <SearchBar />

      </div>

    </main>
  );
}