"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { payWithRazorpay } from "./pay";
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function QuotePay({ token, status, live, deposit, balance }: { token: string; status: string; live: boolean; deposit: number; balance: number }) {
  const [msg, setMsg] = useState(""); const [busy, setBusy] = useState(false); const router = useRouter();
  const part = status === "deposit_paid" ? "balance" : deposit > 0 ? "deposit" : "full";
  if (status === "paid") return <p className="notice ok">Paid in full. Thank you.</p>;
  if (status === "expired") return <p className="notice warn">This quotation has expired. Please contact the studio.</p>;
  return (
    <>
      <button className="btn" style={{ width: "100%" }} disabled={busy || !live} onClick={async () => {
        setBusy(true); setMsg("");
        const r = await fetch("/api/quotes/pay", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ token, part }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) { setMsg(j.error); setBusy(false); return; }
        const res = await payWithRazorpay(j);
        if (res.ok) router.refresh(); else setMsg(res.error);
        setBusy(false);
      }}>{part === "balance" ? `Pay balance ${inr(balance)}` : part === "deposit" ? `Accept and pay deposit ${inr(deposit)}` : "Accept and pay"}</button>
      {!live && <p className="notice warn small">Online payment is not connected yet.</p>}
      {msg && <p className="notice err small" role="alert">{msg}</p>}
    </>
  );
}
