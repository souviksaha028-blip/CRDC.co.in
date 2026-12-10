import { z } from "zod";
import { changeRights } from "@/lib/booking/policy";
import { letter, notifyStudio, sendMail } from "@/lib/email";
import { env, hasPayments } from "@/lib/env";
import { dateTime, inr } from "@/lib/format";
import { razorpay } from "@/lib/payments/razorpay";
import { availableDays } from "@/lib/server/availability";
import { fail, json, rateLimited, requireDb } from "@/lib/server/common";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const Body = z.object({
  ref: z.string().regex(/^CRDC-B-[A-Z2-9]{6}$/),
  token: z.string().regex(/^[a-f0-9]{16,128}$/),
  action: z.enum(["cancel", "reschedule"]),
  start: z.string().datetime({ offset: true }).optional(),
});

export async function POST(req: Request) {
  if (rateLimited(req, 6)) return fail("Too many attempts. Please wait a minute.", 429);
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = Body.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("This link is not valid.", 422);
  const { ref, token, action, start } = parsed.data;
  const db = supabaseAdmin();
  const { data: b } = await db.from("bookings").select("*, services(name, slug, duration_min), customers(name,email)").eq("ref", ref).eq("manage_token", token).maybeSingle();
  if (!b) return fail("This link is not valid.", 404);
  const { data: bs } = await db.from("booking_settings").select("change_cutoff_hours, buffer_min").eq("id", 1).single();
  const rights = changeRights(b, bs?.change_cutoff_hours ?? 48);
  const tz = b.customer_timezone || "Asia/Kolkata";
  const manageUrl = `${env.siteUrl}/booking/${b.ref}?t=${token}`;

  if (action === "cancel") {
    if (!rights.canCancel) return fail(rights.reason, 409);
    const { data: pay } = await db.from("payments").select("id, razorpay_payment_id, amount_inr").eq("kind", "booking").eq("ref_id", b.id).eq("status", "captured").maybeSingle();
    await db.from("bookings").update({ status: "cancelled" }).eq("id", b.id);
    let refunded = false;
    if (pay?.razorpay_payment_id && hasPayments()) {
      try {
        await razorpay().payments.refund(pay.razorpay_payment_id, { amount: Math.round(pay.amount_inr * 100), notes: { booking: b.ref, reason: "Cancelled by client before cutoff" } });
        await db.from("payments").update({ status: "refunded" }).eq("id", pay.id);
        refunded = true;
      } catch (e) {
        await db.from("bookings").update({ admin_notes: `${b.admin_notes ? b.admin_notes + "\n" : ""}Client cancelled; automatic refund failed (${String((e as Error)?.message || e).slice(0, 200)}). Refund from the Razorpay dashboard.` }).eq("id", b.id);
      }
    }
    const note = refunded ? "Your full refund has been issued. Banks usually take 5 to 7 working days to show it." : "Your refund will be issued by the studio within two working days.";
    await sendMail({ to: b.customers.email, subject: `Booking cancelled · ${b.ref}`, html: letter("Your consultation is cancelled", [["Reference", b.ref], ["Session", b.services.name], ["Was", dateTime(b.starts_at, tz)], ["Refund", inr(pay?.amount_inr ?? b.price_inr)]], note) });
    await notifyStudio(`Booking cancelled ${b.ref}`, letter("A client cancelled a consultation", [["Reference", b.ref], ["Client", `${b.customers.name} <${b.customers.email}>`], ["Was (IST)", dateTime(b.starts_at, "Asia/Kolkata")], ["Refund", refunded ? "Issued automatically" : "NOT issued: refund from the Razorpay dashboard"]]));
    return json({ ok: true, refunded });
  }

  // Reschedule: the new time must be one the booking page would offer right now.
  if (!rights.canReschedule) return fail(rights.reason, 409);
  if (!start) return fail("Choose a new time.", 422);
  const { days } = await availableDays(b.services.duration_min, b.mode);
  const wanted = new Date(start).getTime();
  const ok = days.some((d) => d.slots.some((s: { start: string }) => new Date(s.start).getTime() === wanted));
  if (!ok) return fail("That time is no longer available. Please choose another.", 409);
  const newStart = new Date(wanted), newEnd = new Date(wanted + b.services.duration_min * 60_000);
  const blockEnd = new Date(newEnd.getTime() + (bs?.buffer_min ?? 15) * 60_000);
  const { error } = await db.from("bookings").update({
    starts_at: newStart.toISOString(), ends_at: newEnd.toISOString(),
    block: `[${newStart.toISOString()},${blockEnd.toISOString()})`,
    reschedule_count: (b.reschedule_count || 0) + 1,
  }).eq("id", b.id).eq("status", "confirmed");
  if (error) return fail("That time was just taken. Please choose another.", 409);
  await sendMail({ to: b.customers.email, subject: `Booking moved · ${b.ref}`, html: letter("Your consultation has a new time", [["Reference", b.ref], ["Session", b.services.name], ["New time", dateTime(newStart, tz)], ["Previously", dateTime(b.starts_at, tz)]], undefined, { label: "Manage booking", url: manageUrl }) });
  await notifyStudio(`Booking moved ${b.ref}`, letter("A client rescheduled", [["Reference", b.ref], ["Client", `${b.customers.name} <${b.customers.email}>`], ["New time (IST)", dateTime(newStart, "Asia/Kolkata")], ["Previously (IST)", dateTime(b.starts_at, "Asia/Kolkata")]]));
  return json({ ok: true, starts_at: newStart.toISOString() });
}
