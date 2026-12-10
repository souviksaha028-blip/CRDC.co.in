import { z } from "zod";
import { env, hasPayments } from "@/lib/env";
import { createRzpOrder } from "@/lib/payments/razorpay";
import { fail, json, notConnected, requireDb } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({ token: z.string().min(20), part: z.enum(["deposit", "balance", "full"]) });

/** Pay a deposit, the balance or the full amount of an approved quotation. Amount always comes from the database. */
export async function POST(req: Request) {
  const blocked = requireDb(); if (blocked) return blocked;
  if (!hasPayments()) return notConnected("Online payment");
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Invalid request", 422);
  const db = supabaseAdmin();
  const { data: q } = await db.from("quotes").select("*, customers(name,email,phone)").eq("token", parsed.data.token).single();
  if (!q || !["sent", "accepted", "deposit_paid"].includes(q.status)) return fail("This quotation is not open for payment.", 409);
  if (q.valid_until && new Date(q.valid_until + "T23:59:59+05:30") < new Date()) return fail("This quotation has expired. Please contact the studio.", 409);
  const deposit = Math.round((q.total_inr * q.deposit_percent) / 100);
  const amount = parsed.data.part === "deposit" ? deposit : parsed.data.part === "balance" ? q.total_inr - deposit : q.total_inr;
  if (parsed.data.part === "deposit" && q.status === "deposit_paid") return fail("The deposit has already been paid.", 409);
  if (parsed.data.part === "balance" && q.status !== "deposit_paid") return fail("Pay the deposit first.", 409);
  if (amount <= 0) return fail("Nothing to pay.", 409);
  const rz = await createRzpOrder(amount, q.ref, { kind: "quote", ref: q.ref, part: parsed.data.part });
  await db.from("payments").insert({ kind: "quote", ref_id: q.id, razorpay_order_id: rz.id, amount_inr: amount });
  if (q.status === "sent") await db.from("quotes").update({ status: "accepted" }).eq("id", q.id);
  return json({ ref: q.ref, orderId: rz.id, amount: amount * 100, currency: "INR", keyId: env.razorpayKeyId, prefill: { name: q.customers.name, email: q.customers.email, contact: q.customers.phone || "" }, description: q.title });
}
