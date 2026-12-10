import { z } from "zod";
import { hasPayments, env } from "@/lib/env";
import { makeRef } from "@/lib/ids";
import { createRzpOrder } from "@/lib/payments/razorpay";
import { customerSchema, fail, json, notConnected, rateLimited, requireDb, upsertCustomer } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  items: z.array(z.string().min(1)).min(1).max(10),
  customer: customerSchema,
  address: z.object({ line1: z.string().min(3).max(200), line2: z.string().max(200).optional().or(z.literal("")), city: z.string().min(2).max(80), state: z.string().min(2).max(80), postcode: z.string().min(3).max(12), country: z.string().min(2).max(80) }),
  agree: z.literal(true),
});

export async function POST(req: Request) {
  if (rateLimited(req, 6)) return fail("Too many attempts. Please wait a minute.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  if (!hasPayments()) return notConnected("Online payment");
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Please check the form.", 422);
  const { items, customer, address } = parsed.data;

  const db = supabaseAdmin();
  const { data: works } = await db.from("artworks").select("id, slug, title, price_inr, price_mode, status, in_shop").in("slug", items);
  if (!works || works.length !== items.length) return fail("One of these works is no longer listed.", 409);
  if (works.some((w) => w.price_mode !== "show" || !w.price_inr)) return fail("One of these works is priced on request. Please send an enquiry.", 409);

  const { error: rErr } = await db.rpc("reserve_artworks", { p_ids: works.map((w) => w.id), p_minutes: 20 });
  if (rErr) return fail("Sorry, one of these works has just been reserved or sold.", 409, "UNAVAILABLE");

  const domestic = /^india$/i.test(address.country.trim());
  const subtotal = works.reduce((s, w) => s + w.price_inr, 0);
  const shipping = 0; // shipping is included within India; international shipping is invoiced separately (see policy)
  const customerId = await upsertCustomer(customer);
  const ref = makeRef("O");
  const { data: order, error } = await db.from("orders").insert({ ref, customer_id: customerId, shipping_address: address, subtotal_inr: subtotal, shipping_inr: shipping, total_inr: subtotal + shipping, admin_notes: domestic ? null : "International: confirm shipping quote with client." }).select("id").single();
  if (error) { console.error(error); return fail("Could not create the order.", 500); }
  await db.from("order_items").insert(works.map((w) => ({ order_id: order.id, artwork_id: w.id, title: w.title, price_inr: w.price_inr })));
  try {
    const rz = await createRzpOrder(subtotal + shipping, ref, { kind: "order", ref });
    await db.from("payments").insert({ kind: "order", ref_id: order.id, razorpay_order_id: rz.id, amount_inr: subtotal + shipping });
    return json({ ref, orderId: rz.id, amount: (subtotal + shipping) * 100, currency: "INR", keyId: env.razorpayKeyId, prefill: { name: customer.name, email: customer.email, contact: customer.phone || "" }, description: `${works.length} artwork${works.length > 1 ? "s" : ""}` });
  } catch (e) {
    await db.from("artworks").update({ status: "available", reserved_until: null }).in("id", works.map((w) => w.id));
    console.error(e); return fail("The payment service did not respond. Please try again.", 502);
  }
}
