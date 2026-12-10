import { z } from "zod";
import { fail, json, rateLimited, requireDb } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const Body = z.object({
  name: z.string().trim().min(1).max(120),
  email: z.string().trim().email().max(200),
  plan_slug: z.string().trim().max(40),
  note: z.string().max(1000).optional(),
  website: z.string().max(0).optional(), // honeypot
});

export async function POST(req: Request) {
  if (rateLimited(req, 5)) return fail("Too many attempts. Please try again later.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Please check your name and email.", 422);
  const { website: _hp, ...row } = parsed.data;
  void _hp;
  const { error } = await supabaseAdmin().from("membership_interest").upsert({ ...row, email: row.email.toLowerCase(), note: row.note || null }, { onConflict: "email,plan_slug" });
  if (error) return fail("We could not save that just now. Please try again.", 500);
  return json({ ok: true });
}
