import { z } from "zod";
import { getService } from "@/lib/data";
import { hasPayments, env } from "@/lib/env";
import { makeRef } from "@/lib/ids";
import { isSlotAvailable } from "@/lib/booking/slots";
import { createRzpOrder } from "@/lib/payments/razorpay";
import { availableDays } from "@/lib/server/availability";
import { attachmentsSchema, customerSchema, fail, json, notConnected, rateLimited, requireDb, upsertCustomer } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

const schema = z.object({
  service: z.string().min(1),
  mode: z.enum(["online", "in_person"]),
  start: z.string().datetime(),
  timezone: z.string().max(64).optional(),
  requirement: z.string().trim().min(10, "Please describe what you need in a sentence or two.").max(4000),
  attachments: attachmentsSchema,
  customer: customerSchema,
  agree: z.literal(true),
});

export async function POST(req: Request) {
  if (rateLimited(req, 8)) return fail("Too many attempts. Please wait a minute.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  if (!hasPayments()) return notConnected("Online payment");

  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail(parsed.error.issues[0]?.message || "Please check the form.", 422);
  const b = parsed.data;

  const found = await getService(b.service);
  if (!found || found.service.requires_quote) return fail("This service cannot be booked online.", 400);
  const svc = found.service;
  if (!svc.modes.includes(b.mode)) return fail("This format is not offered for this service.", 400);

  // Never trust the client: recompute availability and price on the server.
  const { settings, days } = await availableDays(svc.duration_min, b.mode);
  if (!isSlotAvailable(days, b.start)) return fail("That time is no longer available. Please choose another.", 409, "SLOT_TAKEN");

  const db = supabaseAdmin();
  const customerId = await upsertCustomer(b.customer);
  const ref = makeRef("B");
  const start = new Date(b.start);
  const end = new Date(start.getTime() + svc.duration_min * 60_000);

  const { data: booking, error } = await db.rpc("create_booking_hold", {
    p_ref: ref, p_service: svc.id, p_customer: customerId, p_mode: b.mode, p_start: start.toISOString(), p_end: end.toISOString(),
    p_buffer_min: settings.buffer_min, p_tz: b.timezone || settings.timezone, p_requirement: b.requirement, p_attachments: b.attachments,
    p_price: svc.price_inr, p_hold_minutes: settings.hold_minutes ?? 15, p_max_per_day: settings.max_per_day, p_studio_tz: settings.timezone,
  });
  if (error) {
    if (/SLOT_TAKEN|DAY_FULL/.test(error.message)) return fail("That time was just taken. Please choose another.", 409, "SLOT_TAKEN");
    console.error(error); return fail("Could not hold this time. Please try again.", 500);
  }

  try {
    const order = await createRzpOrder(svc.price_inr, ref, { kind: "booking", ref, service: svc.name });
    await db.from("payments").insert({ kind: "booking", ref_id: booking.id, razorpay_order_id: order.id, amount_inr: svc.price_inr });
    return json({ ref, orderId: order.id, amount: svc.price_inr * 100, currency: "INR", keyId: env.razorpayKeyId, holdMinutes: settings.hold_minutes ?? 15,
      prefill: { name: b.customer.name, email: b.customer.email, contact: b.customer.phone || "" }, description: `${svc.name} · ${svc.duration_min} min` });
  } catch (e) {
    await db.from("bookings").update({ status: "expired" }).eq("id", booking.id);
    console.error(e); return fail("The payment service did not respond. Your time was released; please try again.", 502);
  }
}
