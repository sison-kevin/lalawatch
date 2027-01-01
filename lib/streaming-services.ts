export const STREAMING_REGION = "US";

export const STREAMING_SERVICES = [
  {
    slug: "netflix",
    name: "Netflix",
    providerId: 8,
    brand: "NETFLIX",
    cardClassName: "bg-zinc-950 text-white",
    brandClassName: "font-black tracking-tight text-[#e50914]",
  },
  {
    slug: "prime-video",
    name: "Prime Video",
    providerId: 9,
    brand: "prime video",
    cardClassName: "bg-[#f4f8fc] text-[#111827]",
    brandClassName: "font-black lowercase tracking-tight text-[#111827]",
  },
  {
    slug: "disney-plus",
    name: "Disney+",
    providerId: 337,
    brand: "Disney+",
    cardClassName: "bg-[#071a2d] text-white",
    brandClassName: "font-semibold tracking-tight text-white",
  },
  {
    slug: "hbo-max",
    name: "HBO Max",
    providerId: 1899,
    brand: "HBO max",
    cardClassName:
      "bg-gradient-to-br from-[#111027] via-[#241348] to-[#512bb3] text-white",
    brandClassName: "font-black tracking-tight text-white",
  },
  {
    slug: "hulu",
    name: "Hulu",
    providerId: 15,
    brand: "hulu",
    cardClassName: "bg-[#101610] text-white",
    brandClassName: "font-black lowercase tracking-tight text-[#1ce783]",
  },
] as const;

export type StreamingService = (typeof STREAMING_SERVICES)[number];

export function getStreamingService(slug: string) {
  return STREAMING_SERVICES.find((service) => service.slug === slug);
}
