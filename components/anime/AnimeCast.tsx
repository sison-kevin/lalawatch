import Image from "next/image";
import type { AniListCharacterCredit } from "@/lib/anilist";

type AnimeCastProps = {
  characters: AniListCharacterCredit[];
};

export default function AnimeCast({ characters }: AnimeCastProps) {
  return (
    <section
      id="cast"
      aria-labelledby="anime-cast-heading"
      className="mx-auto max-w-7xl scroll-mt-24 px-5 py-12 sm:px-8 sm:py-16"
    >
      <div className="mb-7">
        <p className="mb-2 text-sm font-bold uppercase tracking-[0.18em] text-primary">
          Meet the characters
        </p>
        <h2
          id="anime-cast-heading"
          className="text-2xl font-black tracking-tight text-foreground sm:text-3xl"
        >
          Characters &amp; Japanese voice cast
        </h2>
      </div>

      {characters.length > 0 ? (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 md:grid-cols-4 lg:grid-cols-6">
          {characters.map(({ node, role, voiceActors }) => {
            const name = node.name.full || "Unknown character";
            const voiceActor = voiceActors[0];

            return (
              <article
                key={node.id}
                className="theme-surface overflow-hidden rounded-2xl border border-border bg-card shadow-sm transition duration-200 hover:-translate-y-0.5 hover:shadow-md"
              >
                <div className="relative aspect-[4/5] overflow-hidden bg-secondary">
                  {node.image.large ? (
                    <Image
                      src={node.image.large}
                      alt={name}
                      fill
                      sizes="(max-width: 640px) 44vw, (max-width: 1024px) 28vw, 180px"
                      className="object-cover transition duration-500 hover:scale-[1.03]"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center text-4xl font-black text-muted-foreground">
                      {name.charAt(0)}
                    </div>
                  )}
                  <span className="absolute left-2 top-2 rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-xs font-semibold capitalize text-white backdrop-blur">
                    {role.toLowerCase()}
                  </span>
                </div>

                <div className="p-3 sm:p-4">
                  <h3 className="line-clamp-1 font-bold text-foreground">
                    {name}
                  </h3>
                  {voiceActor ? (
                    <div className="mt-3 flex items-center gap-2 border-t border-border pt-3">
                      <div className="relative h-9 w-9 shrink-0 overflow-hidden rounded-full bg-secondary">
                        {voiceActor.image.large ? (
                          <Image
                            src={voiceActor.image.large}
                            alt=""
                            fill
                            sizes="36px"
                            className="object-cover"
                          />
                        ) : (
                          <span className="flex h-full items-center justify-center text-xs font-bold text-muted-foreground">
                            {(voiceActor.name.full || "?").charAt(0)}
                          </span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-[0.65rem] font-semibold uppercase tracking-wide text-muted-foreground">
                          Japanese VA
                        </p>
                        <p className="truncate text-xs font-medium text-foreground">
                          {voiceActor.name.full || "Unknown"}
                        </p>
                      </div>
                    </div>
                  ) : (
                    <p className="mt-1 text-sm capitalize text-muted-foreground">
                      {role.toLowerCase()} character
                    </p>
                  )}
                </div>
              </article>
            );
          })}
        </div>
      ) : (
        <p className="theme-surface rounded-2xl border border-border bg-card p-5 text-muted-foreground">
          Character and voice-cast details are not available for this title.
        </p>
      )}
    </section>
  );
}
