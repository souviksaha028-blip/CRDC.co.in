"use client";
import { supabaseBrowser } from "@/lib/supabase/browser";
import { recordMedia } from "@/app/admin/actions";

const OK = ["image/jpeg", "image/png", "image/webp", "image/avif", "video/mp4", "video/webm", "application/pdf"];

/** Uploads to the public media bucket as the signed-in editor (storage rules check the role) and records it in the library. */
export async function uploadMedia(file: File): Promise<string> {
  if (!OK.includes(file.type)) throw new Error(`${file.name}: use JPG, PNG, WebP, AVIF, MP4, WebM or PDF.`);
  if (file.size > 100 * 1024 * 1024) throw new Error(`${file.name} is larger than 100 MB.`);
  const safe = file.name.toLowerCase().replace(/[^a-z0-9.]+/g, "-").replace(/^-+|-+$/g, "");
  const path = `library/${new Date().getFullYear()}/${crypto.randomUUID().slice(0, 8)}-${safe}`;
  const db = supabaseBrowser();
  const { error } = await db.storage.from("media").upload(path, file, { contentType: file.type, cacheControl: "31536000" });
  if (error) throw new Error(error.message);
  const url = db.storage.from("media").getPublicUrl(path).data.publicUrl;
  let width: number | undefined, height: number | undefined;
  if (file.type.startsWith("image/")) { try { const b = await createImageBitmap(file); width = b.width; height = b.height; } catch { /* dimensions optional */ } }
  await recordMedia({ url, storage_path: path, kind: file.type.startsWith("video/") ? "video" : file.type === "application/pdf" ? "document" : "image", alt: "", width, height });
  return url;
}
