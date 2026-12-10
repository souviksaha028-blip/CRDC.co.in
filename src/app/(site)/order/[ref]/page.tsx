import { Fragment } from "react";
import { notFound } from "next/navigation";
import ClearCart from "@/components/ClearCart";
import { PageHead } from "@/components/ui";
import { hasDb } from "@/lib/env";
import { inr } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your order", robots: { index: false } };

const steps = ["paid", "packed", "shipped", "delivered"];

export default async function OrderDone({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!hasDb() || !/^CRDC-O-[A-Z2-9]{6}$/.test(ref)) notFound();
  const { data: o } = await supabaseAdmin().from("orders").select("ref, status, total_inr, tracking_carrier, tracking_number, order_items(title, price_inr)").eq("ref", ref).single();
  if (!o) notFound();
  const at = steps.indexOf(o.status);
  return (
    <>
      {o.status === "paid" && <ClearCart />}
      <PageHead title={o.status === "pending_payment" ? "Waiting for payment confirmation" : "Thank you for your order"} lede={`Order ${o.ref}. Keep this page to follow your order.`} />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap grid2">
          <div className="panel summary">
            <dl>{o.order_items.map((i, k) => <Fragment key={k}><dt>{i.title}</dt><dd>{inr(i.price_inr)}</dd></Fragment>)}</dl>
            <div className="total"><span className="muted">Total</span><b>{inr(o.total_inr)}</b></div>
          </div>
          <div>
            <h3>Tracking</h3>
            <ol className="steps-nav" style={{ display: "grid", gap: 8 }}>{steps.map((s, i) => <li key={s} aria-current={i === at ? "step" : undefined} style={{ color: i <= at ? "var(--ink)" : undefined }}>{s[0].toUpperCase() + s.slice(1)}</li>)}</ol>
            {o.tracking_number && <p>Carrier: {o.tracking_carrier} · Tracking number: <b>{o.tracking_number}</b></p>}
          </div>
        </div>
      </section>
    </>
  );
}
