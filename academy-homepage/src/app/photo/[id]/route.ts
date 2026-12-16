import { getPhotoUrl } from "@/lib/onttle";

/**
 * GET /photo/<row id> → 302 to a fresh signed URL: a teacher's photo, or a class's SEO image (og:image).
 * Pages and link previews point here instead of at Onttle's signed URL, which expires in 5 minutes while an ISR page
 * or a messenger's saved preview address can be much older.
 * Browsers may keep the redirect for 60 seconds; the URL behind it is valid for at least 4 minutes from then.
 */
export async function GET(_request: Request, { params }: RouteContext<"/photo/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const url = await getPhotoUrl(id);
  if (!url) return new Response("Not found", { status: 404 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=60" } });
}
