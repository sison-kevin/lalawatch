import { getTVSeason } from "@/lib/tmdb";

type Props = {
  params: Promise<{
    id: string;
    season: string;
  }>;
};

export async function GET(_request: Request, { params }: Props) {
  const { id, season } = await params;
  const showId = Number(id);
  const seasonNumber = Number(season);

  if (
    !Number.isSafeInteger(showId) ||
    showId <= 0 ||
    !Number.isSafeInteger(seasonNumber) ||
    seasonNumber < 0
  ) {
    return Response.json({ error: "Invalid show or season ID." }, { status: 400 });
  }

  const seasonDetails = await getTVSeason(showId, seasonNumber);
  return Response.json(seasonDetails);
}
