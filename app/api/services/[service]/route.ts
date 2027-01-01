import { getStreamingService } from "@/lib/streaming-services";
import { getTitlesByProvider } from "@/lib/tmdb";

type RouteContext = {
  params: Promise<{
    service: string;
  }>;
};

export async function GET(request: Request, { params }: RouteContext) {
  const { service: slug } = await params;
  const service = getStreamingService(slug);
  if (!service) {
    return Response.json({ error: "Unknown streaming service." }, { status: 404 });
  }

  const rawPage = new URL(request.url).searchParams.get("page") ?? "1";
  const page = Number(rawPage);
  if (!Number.isSafeInteger(page) || page < 1 || page > 500) {
    return Response.json(
      { error: "Page must be between 1 and 500." },
      { status: 400 },
    );
  }

  return Response.json(await getTitlesByProvider(service.providerId, page));
}
