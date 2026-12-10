import "server-only";
import crypto from "crypto";
import Razorpay from "razorpay";
import { hasPayments } from "../env";

export function razorpay() {
  if (!hasPayments()) throw new Error("PAYMENTS_NOT_CONFIGURED");
  return new Razorpay({ key_id: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID!, key_secret: process.env.RAZORPAY_KEY_SECRET! });
}

/** Create a Razorpay order. Amount is whole rupees; Razorpay wants paise. */
export async function createRzpOrder(amountInr: number, receipt: string, notes: Record<string, string>) {
  // payment_capture: money is captured on payment, so it is never auto-refunded as "authorised only".
  return razorpay().orders.create({ amount: Math.round(amountInr * 100), currency: "INR", receipt, notes, payment_capture: true });
}

const safeEqual = (a: string, b: string) => {
  const x = Buffer.from(a), y = Buffer.from(b);
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};

/** Checkout signature: HMAC_SHA256(order_id + "|" + payment_id, key_secret). */
export function verifyCheckoutSignature(orderId: string, paymentId: string, signature: string) {
  const expected = crypto.createHmac("sha256", process.env.RAZORPAY_KEY_SECRET!).update(`${orderId}|${paymentId}`).digest("hex");
  return safeEqual(expected, signature);
}

/** Webhook signature: HMAC_SHA256(raw body, webhook secret). */
export function verifyWebhookSignature(rawBody: string, signature: string) {
  const secret = process.env.RAZORPAY_WEBHOOK_SECRET;
  if (!secret) return false;
  const expected = crypto.createHmac("sha256", secret).update(rawBody).digest("hex");
  return safeEqual(expected, signature);
}
