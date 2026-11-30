import { searchAnime } from "@/lib/anilist";

export async function GET(request: Request) {
  const query = new URL(request.url).searchParams.get("query")?.trim() ?? "";

  if (!query) {
    return Response.json({ results: [] });
  }

  if (query.length > 100) {
    return Response.json(
      { error: "Search query must be 100 characters or fewer." },
      { status: 400 },
    );
  }

  const results = await searchAnime(query);
  return Response.json({ results });
}
