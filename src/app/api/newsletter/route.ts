import { z } from "zod";
import { fail, json, rateLimited, requireDb } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

export async function POST(req: Request) {
  if (rateLimited(req, 5)) return fail("Too many attempts.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = z.object({ email: z.string().email().max(200) }).safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Please enter a valid email.", 422);
  await supabaseAdmin().from("newsletter").upsert({ email: parsed.data.email.toLowerCase() });
  return json({ ok: true });
}
