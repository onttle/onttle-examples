import { getMenuPhotoUrl } from "@/lib/onttle";

/**
 * GET /menu-photo/<menu item id> → 302 to a fresh signed URL of that item's photo.
 * Pages link here instead of to Onttle's signed URL, which expires in 5 minutes while an ISR page can be older.
 * Browsers may keep the redirect for 60 seconds; the URL behind it is valid for at least 4 minutes from then.
 */
export async function GET(_request: Request, { params }: RouteContext<"/menu-photo/[id]">) {
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/i.test(id)) return new Response("Not found", { status: 404 });
  const url = await getMenuPhotoUrl(id);
  if (!url) return new Response("Not found", { status: 404 });
  return new Response(null, { status: 302, headers: { Location: url, "Cache-Control": "public, max-age=60" } });
}
