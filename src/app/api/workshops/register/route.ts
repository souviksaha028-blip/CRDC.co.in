import { z } from "zod";
import { env, hasPayments } from "@/lib/env";
import { makeRef } from "@/lib/ids";
import { createRzpOrder } from "@/lib/payments/razorpay";
import { customerSchema, fail, json, notConnected, rateLimited, requireDb, upsertCustomer } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({ workshop: z.string().uuid(), seats: z.number().int().min(1).max(10), customer: customerSchema });

export async function POST(req: Request) {
  if (rateLimited(req, 6)) return fail("Too many attempts.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Please check the form.", 422);
  const db = supabaseAdmin();
  const { data: w } = await db.from("workshops").select("*").eq("id", parsed.data.workshop).eq("status", "published").single();
  if (!w) return fail("This programme is not open for registration.", 404);
  const { data: regs } = await db.from("workshop_registrations").select("seats, status, created_at").eq("workshop_id", w.id).in("status", ["confirmed", "pending_payment"]);
  const recent = (r: { status: string; created_at: string }) => r.status === "confirmed" || Date.now() - new Date(r.created_at).getTime() < 20 * 60_000;
  const taken = (regs || []).filter(recent).reduce((s, r) => s + r.seats, 0);
  if (taken + parsed.data.seats > w.capacity) return fail("Not enough seats left.", 409);
  const customerId = await upsertCustomer(parsed.data.customer);
  const ref = makeRef("W");
  const amount = w.price_inr * parsed.data.seats;
  const { data: reg } = await db.from("workshop_registrations").insert({ ref, workshop_id: w.id, customer_id: customerId, seats: parsed.data.seats, amount_inr: amount, status: amount ? "pending_payment" : "confirmed" }).select("id").single();
  if (!amount) return json({ ref, free: true });
  if (!hasPayments()) return notConnected("Online payment");
  const rz = await createRzpOrder(amount, ref, { kind: "workshop", ref });
  await db.from("payments").insert({ kind: "workshop", ref_id: reg!.id, razorpay_order_id: rz.id, amount_inr: amount });
  return json({ ref, orderId: rz.id, amount: amount * 100, currency: "INR", keyId: env.razorpayKeyId, prefill: { name: parsed.data.customer.name, email: parsed.data.customer.email }, description: w.title });
}
