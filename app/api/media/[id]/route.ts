import { getMedia } from "@/lib/server/admin-store";

export const runtime = "nodejs";

/** Serves photographs uploaded through the admin. Ids are random and never reused, so they cache for a year. */
export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  if (!/^[A-Za-z0-9_-]{6,32}$/.test(id)) return new Response("Not found", { status: 404 });
  const bytes = await getMedia(id);
  if (!bytes) return new Response("Not found", { status: 404 });
  return new Response(new Uint8Array(bytes), {
    headers: {
      "Content-Type": "image/jpeg",
      "Cache-Control": "public, max-age=31536000, immutable",
      "X-Content-Type-Options": "nosniff",
    },
  });
}
