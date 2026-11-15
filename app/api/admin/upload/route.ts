import { randomBytes } from "node:crypto";
import { guardApi } from "@/lib/server/admin-auth";
import { putMedia, storageMode } from "@/lib/server/admin-store";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const MAX_BYTES = 4 * 1024 * 1024; // the admin shrinks photos in the browser first (about 400 KB each)

/** Read width/height from a JPEG (also proves it is a real JPEG). Returns null if it isn't one. */
function jpegSize(b: Buffer): { width: number; height: number } | null {
  if (b.length < 4 || b[0] !== 0xff || b[1] !== 0xd8 || b[2] !== 0xff) return null;
  let i = 2;
  while (i + 9 < b.length) {
    if (b[i] !== 0xff) { i++; continue; }
    const marker = b[i + 1]!;
    if (marker === 0xd8 || (marker >= 0xd0 && marker <= 0xd7) || marker === 0x01) { i += 2; continue; }
    const len = b.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc) {
      return { height: b.readUInt16BE(i + 5), width: b.readUInt16BE(i + 7) };
    }
    i += 2 + len;
  }
  return null;
}

/** Upload one photograph (JPEG, already resized by the admin page). Only a signed-in admin can call this. */
export async function POST(req: Request) {
  const denied = await guardApi(req);
  if (denied) return denied;
  if (storageMode() === "none") return Response.json({ error: "No storage is set up (add DATABASE_URL)." }, { status: 503 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Invalid upload" }, { status: 400 });
  }
  const file = form.get("file");
  if (!(file instanceof File)) return Response.json({ error: "No file" }, { status: 400 });
  if (file.size > MAX_BYTES) return Response.json({ error: "That photo is too large (max 4 MB after resizing)." }, { status: 413 });

  const bytes = Buffer.from(await file.arrayBuffer());
  const size = jpegSize(bytes);
  if (!size) return Response.json({ error: "Only JPEG photographs can be uploaded." }, { status: 415 });

  const blurRaw = form.get("blur");
  const blur = typeof blurRaw === "string" && blurRaw.startsWith("data:image/jpeg;base64,") && blurRaw.length < 3000 ? blurRaw : "";
  const id = randomBytes(9).toString("base64url");
  try {
    await putMedia(id, bytes, { width: size.width, height: size.height, blur });
  } catch (e) {
    console.error("[admin] upload failed", e instanceof Error ? e.message : "");
    return Response.json({ error: "Could not store the photo." }, { status: 500 });
  }
  return Response.json({ id, width: size.width, height: size.height, blur }, { headers: { "Cache-Control": "no-store" } });
}
