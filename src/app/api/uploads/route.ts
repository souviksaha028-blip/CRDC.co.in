import { z } from "zod";
import { randomUUID } from "crypto";
import { fail, json, rateLimited, requireDb } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  name: z.string().max(160),
  type: z.enum(["image/jpeg", "image/png", "image/webp", "image/heic", "application/pdf"]),
  size: z.number().int().positive().max(20 * 1024 * 1024),
});

/** Issues a one-time signed URL so a visitor can upload a reference file to the private bucket. */
export async function POST(req: Request) {
  if (rateLimited(req, 20)) return fail("Too many uploads. Please wait a minute.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Only JPG, PNG, WebP, HEIC or PDF up to 20 MB.", 422);
  const safe = parsed.data.name.toLowerCase().replace(/[^\w.-]+/g, "-").slice(-80);
  const path = `incoming/${randomUUID()}/${safe}`;
  const { data, error } = await supabaseAdmin().storage.from("enquiry-uploads").createSignedUploadUrl(path);
  if (error) return fail("Upload is unavailable right now.", 500);
  return json({ path, token: data.token, signedUrl: data.signedUrl });
}
