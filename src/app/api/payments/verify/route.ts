import { z } from "zod";
import { verifyCheckoutSignature } from "@/lib/payments/razorpay";
import { finalizePayment } from "@/lib/server/finalize";
import { fail, json, requireDb } from "@/lib/server/common";

const schema = z.object({ razorpay_order_id: z.string(), razorpay_payment_id: z.string(), razorpay_signature: z.string() });

/** Called by the browser after Razorpay Checkout succeeds. Nothing is confirmed unless the signature verifies. */
export async function POST(req: Request) {
  const blocked = requireDb(); if (blocked) return blocked;
  const parsed = schema.safeParse(await req.json().catch(() => ({})));
  if (!parsed.success) return fail("Invalid payment response", 422);
  const { razorpay_order_id: o, razorpay_payment_id: p, razorpay_signature: s } = parsed.data;
  if (!verifyCheckoutSignature(o, p, s)) return fail("Payment could not be verified.", 400, "BAD_SIGNATURE");
  const r = await finalizePayment(o, p);
  if (!r.ok) return fail("Payment verified but the record was not found. The studio has been notified.", 500);
  return json({ ok: true });
}
