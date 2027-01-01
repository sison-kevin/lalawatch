import { getKoreanDramas } from "@/lib/tmdb";

export async function GET(request: Request) {
  const rawPage = new URL(request.url).searchParams.get("page") ?? "1";
  const page = Number(rawPage);
  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    return Response.json(
      { error: "Page must be between 1 and 500." },
      { status: 400 },
    );
  }

  const catalog = await getKoreanDramas(page);
  return Response.json({
    page: catalog.page,
    totalPages: catalog.total_pages,
    results: catalog.results,
  });
}
