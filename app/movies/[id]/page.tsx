import Image from "next/image";
import HeroBanner from "@/components/layout/HeroBanner";
import SimilarTitlesCarousel from "@/components/movie/SimilarTitlesCarousel";
import {
  getMovieDetails,
  type SimilarTitle,
  type TMDBCastMember,
} from "@/lib/tmdb";


type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function MoviePage({
  params,
}: Props) {
  const { id } = await params;

  const movie = await getMovieDetails(Number(id));
  const cast = (movie.credits?.cast ?? []) as TMDBCastMember[];
  const similar = (movie.similar?.results ?? []) as SimilarTitle[];

  return (
    <main className="bg-background text-foreground">
      <HeroBanner
        detailPage
        items={[
          {
            media: movie,
            mediaType: "movie",
          },
        ]}
      />

      {/* ACTORS */}

      <section id="cast" className="mx-auto max-w-7xl scroll-mt-24 px-5 py-16 sm:px-8">

        <h2 className="mb-8 text-3xl font-bold">
          Cast
        </h2>

        <div className="grid grid-cols-2 gap-5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">

          {cast
            .slice(0, 12)
            .map((actor) => (

              <div key={actor.id}>

                {actor.profile_path ? (
                  <Image
                    src={`https://image.tmdb.org/t/p/w500${actor.profile_path}`}
                    alt={actor.name}
                    width={180}
                    height={250}
                    className="rounded-xl"
                  />
                ) : (
                  <div
                    role="img"
                    aria-label={`${actor.name} portrait unavailable`}
                    className="flex aspect-[2/3] w-full items-center justify-center rounded-2xl bg-secondary text-4xl font-semibold text-muted-foreground"
                  >
                    {actor.name.charAt(0)}
                  </div>
                )}

                <h3 className="mt-3 font-bold">

                  {actor.name}

                </h3>

                <p className="text-sm text-muted-foreground">

                  {actor.character}

                </p>

              </div>

            ))}

        </div>

      </section>

      <SimilarTitlesCarousel
        title="Similar Movies"
        mediaType="movie"
        titles={similar}
      />

    </main>
  );
}