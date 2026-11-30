import Image from "next/image";
import TVEpisodes from "@/components/tv/TVEpisodes";
import HeroBanner from "@/components/layout/HeroBanner";
import SimilarTitlesCarousel from "@/components/movie/SimilarTitlesCarousel";
import {
  getTVSeason,
  getTVShow,
  type SimilarTitle,
  type TMDBCastMember,
  type TMDBTVEpisode,
  type TMDBTVSeason,
} from "@/lib/tmdb";


type Props = {
  params: Promise<{
    id: string;
  }>;
};

export default async function TVPage({
  params,
}: Props) {
  const { id } = await params;

  const show = await getTVShow(Number(id));
  const cast = (show.credits?.cast ?? []) as TMDBCastMember[];
  const similar = (show.similar?.results ?? []) as SimilarTitle[];
  const seasons = (show.seasons ?? []) as TMDBTVSeason[];
  const availableSeasons = seasons.filter(
    (season) => season.episode_count > 0,
  );
  const regularSeasons = availableSeasons.filter(
    (season) => season.season_number > 0,
  );
  const initialSeason =
    (regularSeasons.length > 0 ? regularSeasons : availableSeasons)[0];
  let initialEpisodes: TMDBTVEpisode[] = [];
  let initialEpisodeError: string | undefined;

  if (initialSeason) {
    try {
      const seasonDetails = await getTVSeason(
        show.id,
        initialSeason.season_number,
      );
      initialEpisodes = seasonDetails.episodes ?? [];
    } catch (error) {
      console.error("Failed to load initial TV season episodes:", error);
      initialEpisodeError =
        "Episodes could not be loaded. Please try again.";
    }
  }

  return (
    <main className="bg-background text-foreground">
      <HeroBanner
        detailPage
        items={[
          {
            media: show,
            mediaType: "tv",
          },
        ]}
      />

      <TVEpisodes
        showId={show.id}
        seasons={seasons}
        initialEpisodes={initialEpisodes}
        initialError={initialEpisodeError}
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
        title="Similar TV Shows"
        mediaType="tv"
        titles={similar}
      />

    </main>
  );
}