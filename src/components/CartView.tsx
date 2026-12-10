"use client";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { useAccount } from "./Account";
import { useCart } from "./Cart";
import { payWithRazorpay } from "./pay";

const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function CartView({ live }: { live: boolean }) {
  const { items, remove } = useCart();
  const router = useRouter();
  const acct = useAccount();
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState("");
  const total = items.reduce((s, i) => s + i.price_inr, 0);
  if (!items.length) return <div><p className="lede">Your cart is empty.</p><Link className="btn" href="/collection">Browse the collection</Link></div>;
  return (
    <div className="split" style={{ gridTemplateColumns: "minmax(0,6fr) minmax(0,5fr)" }}>
      <div>
        {items.map((i) => (
          <div key={i.slug} style={{ display: "grid", gridTemplateColumns: "96px minmax(0,1fr) auto", gap: 18, alignItems: "center", padding: "18px 0", borderTop: "1px solid var(--line)" }}>
            {i.image ? <Image src={i.image} alt="" width={96} height={96} style={{ objectFit: "cover", width: 96, height: 96 }} /> : <span />}
            <div><Link href={`/collection/${i.slug}`} style={{ fontFamily: "var(--display)", fontSize: 22, textDecoration: "none" }}>{i.title}</Link><br /><button onClick={() => remove(i.slug)} style={{ background: "none", border: 0, padding: 0, color: "var(--ink-soft)", textDecoration: "underline", cursor: "pointer", minHeight: 32 }}>Remove</button></div>
            <b className="nowrap" style={{ fontWeight: 500 }}>{inr(i.price_inr)}</b>
          </div>
        ))}
        <div className="total" style={{ marginTop: 8 }}><span className="muted">Total</span><b>{inr(total)}</b></div>
      </div>
      <form className="panel form" onSubmit={async (e) => {
        e.preventDefault(); if (!live) return;
        const fd = Object.fromEntries(new FormData(e.currentTarget)) as Record<string, string>;
        setBusy(true); setErr("");
        try {
          const r = await fetch("/api/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
            items: items.map((i) => i.slug), agree: fd.agree === "on",
            customer: { name: fd.name, email: fd.email, phone: fd.phone, country: fd.country },
            address: { line1: fd.line1, line2: fd.line2, city: fd.city, state: fd.state, postcode: fd.postcode, country: fd.country },
          }) });
          const j = await r.json();
          if (!r.ok) throw new Error(j.error);
          const res = await payWithRazorpay(j);
          if (res.ok) router.push(`/order/${j.ref}`); else throw new Error(res.error);
        } catch (e2) { setErr((e2 as Error).message); } finally { setBusy(false); }
      }}>
        <h3 className="full">Delivery details</h3>
        <label className="field">Full name<input key={`n-${acct.user?.email}`} name="name" required autoComplete="name" defaultValue={acct.user?.name} /></label>
        <label className="field">Email<input key={`e-${acct.user?.email}`} name="email" type="email" required autoComplete="email" defaultValue={acct.user?.email} /></label>
        <label className="field">Phone<input name="phone" type="tel" required autoComplete="tel" /></label>
        <label className="field">Country<input name="country" required defaultValue="India" autoComplete="country-name" /></label>
        <label className="field full">Address<input name="line1" required autoComplete="address-line1" /></label>
        <label className="field full">Address line 2 <small>optional</small><input name="line2" autoComplete="address-line2" /></label>
        <label className="field">City<input name="city" required autoComplete="address-level2" /></label>
        <label className="field">State<input name="state" required autoComplete="address-level1" /></label>
        <label className="field">PIN / postcode<input name="postcode" required autoComplete="postal-code" /></label>
        <label className="check full"><input type="checkbox" name="agree" required /><span>I accept the <a href="/policies/terms" target="_blank">terms of sale</a> and <a href="/policies/refunds" target="_blank">returns policy</a>.</span></label>
        <button className="btn full" disabled={busy || !live}>{busy ? "Processing…" : `Pay ${inr(total)}`}</button>
        {!live && <p className="notice warn small full">Checkout opens once the studio connects its payment account. Until then, enquire about any work from its page.</p>}
        {err && <p className="notice err small full" role="alert">{err}</p>}
      </form>
    </div>
  );
}
