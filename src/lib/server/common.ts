import "server-only";
import { NextResponse } from "next/server";
import { z } from "zod";
import { hasDb } from "../env";
import { supabaseAdmin } from "../supabase/server";

export const json = (data: unknown, status = 200) => NextResponse.json(data, { status });
export const fail = (message: string, status = 400, code?: string) => NextResponse.json({ error: message, code }, { status });

/** Honest refusal when a service has not been connected yet. */
export const notConnected = (what: string) =>
  fail(`${what} is not connected yet. Please email the studio instead.`, 503, "NOT_CONNECTED");

export const requireDb = () => (hasDb() && process.env.SUPABASE_SERVICE_ROLE_KEY ? null : notConnected("The booking and enquiry system"));

export const customerSchema = z.object({
  name: z.string().trim().min(2).max(120),
  email: z.string().trim().email().max(200),
  phone: z.string().trim().max(40).optional().or(z.literal("")),
  country: z.string().trim().max(80).optional().or(z.literal("")),
});
export type CustomerIn = z.infer<typeof customerSchema>;

export async function upsertCustomer(c: CustomerIn) {
  const db = supabaseAdmin();
  const email = c.email.toLowerCase();
  const { data, error } = await db.from("customers")
    .upsert({ email, name: c.name, phone: c.phone || null, country: c.country || null }, { onConflict: "email" })
    .select("id").single();
  if (error) throw error;
  return data.id as string;
}

/** Storage paths returned by /api/uploads must stay inside the private bucket's "incoming/" folder. */
export const attachmentsSchema = z.array(z.string().regex(/^incoming\/[\w-]+\/[\w.-]+$/)).max(8).default([]);

/** Simple in-memory rate limit per IP (resets on deploy). Use a shared store for multi-instance hosting. */
const hits = new Map<string, number[]>();
export function rateLimited(req: Request, max = 10, windowMs = 60_000) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const list = (hits.get(ip) || []).filter((t) => now - t < windowMs);
  list.push(now);
  hits.set(ip, list);
  return list.length > max;
}
