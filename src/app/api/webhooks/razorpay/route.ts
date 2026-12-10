import { verifyWebhookSignature } from "@/lib/payments/razorpay";
import { finalizePayment } from "@/lib/server/finalize";
import { supabaseAdmin } from "@/lib/supabase/server";

/**
 * Backup confirmation straight from Razorpay, in case the visitor closes the tab before verification.
 * Configure in Razorpay Dashboard -> Webhooks with URL https://<site>/api/webhooks/razorpay
 */
export async function POST(req: Request) {
  const raw = await req.text();
  const sig = req.headers.get("x-razorpay-signature") || "";
  if (!verifyWebhookSignature(raw, sig)) return new Response("bad signature", { status: 400 });
  const evt = JSON.parse(raw);
  const payment = evt.payload?.payment?.entity;
  if ((evt.event === "payment.captured" || evt.event === "order.paid") && payment?.order_id) {
    await finalizePayment(payment.order_id, payment.id, evt);
  } else if (evt.event === "payment.failed" && payment?.order_id) {
    await supabaseAdmin().from("payments").update({ status: "failed", raw: evt }).eq("razorpay_order_id", payment.order_id).neq("status", "captured");
  } else if (evt.event === "refund.processed") {
    const pid = evt.payload?.refund?.entity?.payment_id;
    if (pid) await supabaseAdmin().from("payments").update({ status: "refunded" }).eq("razorpay_payment_id", pid);
  }
  return new Response("ok");
}
