import { getStudio } from "@/lib/studios";
import { getStudioMovies } from "@/lib/tmdb";

type RouteContext = {
  params: Promise<{
    studio: string;
  }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  const { studio: slug } = await params;
  const studio = getStudio(slug);
  if (!studio) {
    return Response.json({ error: "Studio not found." }, { status: 404 });
  }

  const pageParam = new URL(request.url).searchParams.get("page") ?? "1";
  const page = Number(pageParam);
  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    return Response.json({ error: "Invalid catalog page." }, { status: 400 });
  }

  const catalog = await getStudioMovies(studio.companyId, page);
  return Response.json({
    page: catalog.page,
    totalPages: catalog.total_pages,
    results: catalog.results.map((item) => ({
      ...item,
      media_type: "movie" as const,
    })),
  });
}
