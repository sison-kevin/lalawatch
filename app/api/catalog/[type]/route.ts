import { getPopularAnimePage } from "@/lib/anilist";
import { getPopular, getPopularTV } from "@/lib/tmdb";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const type = requestUrl.pathname.split("/").filter(Boolean).pop() ?? "";
  const rawPage = requestUrl.searchParams.get("page") ?? "1";
  const page = Number(rawPage);

  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    return Response.json({ error: "Page must be between 1 and 500." }, { status: 400 });
  }

  if (type === "movies") {
    const data = await getPopular(page);
    return Response.json({
      page: data.page,
      totalPages: data.total_pages,
      results: data.results
        .map((item) => ({ ...item, media_type: "movie" as const }))
        .sort((first, second) => second.popularity - first.popularity),
    });
  }

  if (type === "tv-shows") {
    const data = await getPopularTV(page);
    return Response.json({
      page: data.page,
      totalPages: data.total_pages,
      results: data.results
        .map((item) => ({ ...item, media_type: "tv" as const }))
        .sort((first, second) => second.popularity - first.popularity),
    });
  }

  if (type === "anime") {
    const data = await getPopularAnimePage(page, 50);
    return Response.json({
      page: data.page,
      totalPages: data.totalPages,
      results: [...data.results].sort(
        (first, second) =>
          (second.popularity ?? 0) - (first.popularity ?? 0),
      ),
    });
  }

  return Response.json({ error: "Unknown catalog." }, { status: 404 });
}
