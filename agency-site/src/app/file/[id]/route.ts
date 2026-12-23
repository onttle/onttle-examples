import { getFileUrl } from "@/lib/onttle";

/**
 * GET /file/<file id>?w=<least width> → 302 to a fresh signed URL of an image shown on this site (a case study's
 * cover, gallery or SEO image, or a team photo).
 * Pages and link previews point here instead of at Onttle's signed URL, which expires in 5 minutes while an ISR page
 * or a messenger's saved preview address can be much older.
 * Browsers may keep the redirect for 60 seconds; the URL behind it is valid for at least 3 minutes from then.
 */
export async function GET(request: Request, { params }: RouteContext<"/file/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) return new Response("Not found", { status: 404 });
  const w = Number(new URL(request.url).searchParams.get("w"));
  const url = await getFileUrl(id, Number.isInteger(w) && w > 0 && w <= 4000 ? w : undefined);
  if (!url) return new Response("Not found", { status: 404 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=60" } });
}
