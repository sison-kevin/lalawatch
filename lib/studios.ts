export type Studio = {
  slug: string;
  name: string;
  companyId: number;
  mark: string;
  markClassName: string;
  accentColor: string;
};

export const STUDIOS: Studio[] = [
  {
    slug: "marvel",
    name: "Marvel",
    companyId: 420,
    mark: "MARVEL",
    markClassName: "font-sans text-4xl font-black tracking-[-0.08em] text-foreground sm:text-5xl",
    accentColor: "#ed1d24",
  },
  {
    slug: "a24",
    name: "A24",
    companyId: 41077,
    mark: "A24",
    markClassName: "font-serif text-6xl font-medium tracking-[-0.12em] text-foreground sm:text-7xl",
    accentColor: "#302d3b",
  },
  {
    slug: "pixar",
    name: "Pixar",
    companyId: 3,
    mark: "PIXAR",
    markClassName: "font-serif text-4xl font-black tracking-[0.04em] text-foreground sm:text-5xl",
    accentColor: "#2b79bd",
  },
  {
    slug: "studio-ghibli",
    name: "Studio Ghibli",
    companyId: 10342,
    mark: "STUDIO GHIBLI",
    markClassName: "font-serif text-xl font-bold tracking-wide text-foreground sm:text-3xl",
    accentColor: "#447a54",
  },
  {
    slug: "dc",
    name: "DC",
    companyId: 9993,
    mark: "DC",
    markClassName: "font-sans text-5xl font-black italic tracking-tight text-foreground sm:text-6xl",
    accentColor: "#0076ce",
  },
  {
    slug: "warner-bros",
    name: "Warner Bros.",
    companyId: 174,
    mark: "WB",
    markClassName: "font-serif text-5xl font-black text-foreground sm:text-6xl",
    accentColor: "#d6a31e",
  },
  {
    slug: "universal",
    name: "Universal",
    companyId: 33,
    mark: "UNIVERSAL",
    markClassName: "font-serif text-2xl font-black tracking-tight text-foreground sm:text-4xl",
    accentColor: "#14295c",
  },
  {
    slug: "disney",
    name: "Disney",
    companyId: 2,
    mark: "Walt Disney",
    markClassName: "font-serif text-2xl italic text-foreground sm:text-4xl",
    accentColor: "#3158a4",
  },
  {
    slug: "paramount",
    name: "Paramount",
    companyId: 4,
    mark: "PARAMOUNT",
    markClassName: "font-serif text-xl font-bold tracking-tight text-foreground sm:text-3xl",
    accentColor: "#1688c9",
  },
  {
    slug: "lionsgate",
    name: "Lionsgate",
    companyId: 1632,
    mark: "LIONSGATE",
    markClassName: "font-sans text-2xl font-black tracking-tight text-foreground sm:text-4xl",
    accentColor: "#6b3a2e",
  },
  {
    slug: "blumhouse",
    name: "Blumhouse",
    companyId: 3172,
    mark: "BLUMHOUSE",
    markClassName: "font-sans text-xl font-light tracking-[0.12em] text-foreground sm:text-3xl",
    accentColor: "#424242",
  },
  {
    slug: "legendary",
    name: "Legendary",
    companyId: 923,
    mark: "LEGENDARY",
    markClassName: "font-serif text-xl font-bold tracking-[0.18em] text-foreground sm:text-3xl",
    accentColor: "#345e3b",
  },
  {
    slug: "dreamworks",
    name: "DreamWorks",
    companyId: 7,
    mark: "DREAMWORKS",
    markClassName: "font-serif text-xl font-bold tracking-tight text-foreground sm:text-3xl",
    accentColor: "#2781c2",
  },
  {
    slug: "columbia",
    name: "Columbia",
    companyId: 5,
    mark: "COLUMBIA",
    markClassName: "font-sans text-2xl font-black tracking-tight text-foreground sm:text-4xl",
    accentColor: "#2b5b99",
  },
];

export function getStudio(slug: string) {
  return STUDIOS.find((studio) => studio.slug === slug);
}
