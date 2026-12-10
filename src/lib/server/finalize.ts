import "server-only";
import { sendMail, notifyStudio, letter } from "../email";
import { dateTime, inr } from "../format";
import { supabaseAdmin } from "../supabase/server";
import { env } from "../env";

type Pay = { id: string; kind: string; ref_id: string; amount_inr: number; status: string; razorpay_order_id: string };

/**
 * Called after a payment is verified (checkout signature or webhook). Idempotent:
 * running it twice for the same payment does nothing the second time.
 */
export async function finalizePayment(razorpayOrderId: string, razorpayPaymentId: string, raw?: unknown) {
  const db = supabaseAdmin();
  const { data: pay } = await db.from("payments").select("*").eq("razorpay_order_id", razorpayOrderId).single<Pay>();
  if (!pay) return { ok: false, reason: "unknown-order" };
  if (pay.status === "captured") return { ok: true, already: true, pay };

  await db.from("payments").update({ status: "captured", razorpay_payment_id: razorpayPaymentId, raw: raw ?? null }).eq("id", pay.id);

  if (pay.kind === "booking") {
    const { data: b } = await db.from("bookings").select("*, services(name), customers(name,email)").eq("id", pay.ref_id).single();
    if (!b) return { ok: false, reason: "booking-missing" };
    // If the hold expired before payment arrived, keep the slot only if nobody else took it.
    const { error } = await db.from("bookings").update({ status: "confirmed", held_until: null }).eq("id", b.id);
    const status = error ? "needs_attention" : "confirmed";
    if (error) await db.from("bookings").update({ status: "needs_attention", admin_notes: "Paid after hold expired and slot was taken. Reschedule or refund." }).eq("id", b.id);
    const tz = b.customer_timezone || "Asia/Kolkata";
    const { data: bs } = await db.from("booking_settings").select("cancellation_policy").eq("id", 1).single();
    await sendMail({
      to: b.customers.email,
      subject: status === "confirmed" ? `Booking confirmed · ${b.ref}` : `Payment received · ${b.ref}`,
      html: letter(status === "confirmed" ? "Your consultation is confirmed" : "We received your payment", [
        ["Reference", b.ref], ["Session", b.services.name], ["When", dateTime(b.starts_at, tz)],
        ["Format", b.mode === "online" ? "Online (link to follow)" : "In person at the studio"], ["Paid", inr(b.price_inr)], ["Payment ID", razorpayPaymentId],
      ], status === "confirmed" ? (bs?.cancellation_policy || "") : "The time you chose was taken while your payment was processing. The studio will contact you within one working day to reschedule or refund in full.",
        status === "confirmed" && b.manage_token ? { label: "Reschedule or cancel", url: `${env.siteUrl}/booking/${b.ref}?t=${b.manage_token}` } : undefined),
    });
    await notifyStudio(`New booking ${b.ref}`, letter("New consultation booking", [["Reference", b.ref], ["Client", `${b.customers.name} <${b.customers.email}>`], ["Session", b.services.name], ["When (IST)", dateTime(b.starts_at, "Asia/Kolkata")], ["Status", status]]));
  }

  if (pay.kind === "order") {
    const { data: o } = await db.from("orders").select("*, customers(name,email), order_items(title, price_inr, artwork_id)").eq("id", pay.ref_id).single();
    if (!o) return { ok: false, reason: "order-missing" };
    await db.from("orders").update({ status: "paid" }).eq("id", o.id);
    await db.from("artworks").update({ status: "sold", reserved_until: null }).in("id", o.order_items.map((i: { artwork_id: string }) => i.artwork_id));
    await sendMail({ to: o.customers.email, subject: `Order confirmed · ${o.ref}`, html: letter("Thank you for your order", [
      ["Reference", o.ref], ...o.order_items.map((i: { title: string; price_inr: number }) => [i.title, inr(i.price_inr)] as [string, string]),
      ["Shipping", inr(o.shipping_inr)], ["Total paid", inr(o.total_inr)], ["Payment ID", razorpayPaymentId],
    ], "We will send tracking details when your artwork is crated and dispatched. A signed certificate of authenticity travels with each original.") });
    await notifyStudio(`New order ${o.ref}`, letter("New artwork order", [["Reference", o.ref], ["Client", o.customers.email], ["Total", inr(o.total_inr)]]));
  }

  if (pay.kind === "quote") {
    const { data: q } = await db.from("quotes").select("*, customers(name,email)").eq("id", pay.ref_id).single();
    if (q) {
      const full = pay.amount_inr >= q.total_inr;
      await db.from("quotes").update({ status: full ? "paid" : "deposit_paid" }).eq("id", q.id);
      if (q.enquiry_id) await db.from("enquiries").update({ status: "in_progress" }).eq("id", q.enquiry_id);
      await sendMail({ to: q.customers.email, subject: `Payment received · ${q.ref}`, html: letter("Payment received", [["Quotation", q.ref], ["Project", q.title], ["Paid", inr(pay.amount_inr)], ["Payment ID", razorpayPaymentId]], "Work begins as agreed. We will keep you updated at each stage.") });
      await notifyStudio(`Quote payment ${q.ref}`, letter("Quotation payment", [["Quote", q.ref], ["Amount", inr(pay.amount_inr)]]));
    }
  }

  if (pay.kind === "workshop") {
    const { data: r } = await db.from("workshop_registrations").select("*, workshops(title, starts_at, location), customers(email)").eq("id", pay.ref_id).single();
    if (r) {
      await db.from("workshop_registrations").update({ status: "confirmed" }).eq("id", r.id);
      await sendMail({ to: r.customers.email, subject: `Registration confirmed · ${r.ref}`, html: letter("You're registered", [["Reference", r.ref], ["Programme", r.workshops.title], ["When", r.workshops.starts_at ? dateTime(r.workshops.starts_at) : "To be scheduled"], ["Seats", r.seats], ["Paid", inr(r.amount_inr)]]) });
    }
  }
  return { ok: true, pay };
}
