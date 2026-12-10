"use client";
import { useState } from "react";
import { payWithRazorpay } from "./pay";

export default function WorkshopRegister({ id, title, live }: { id: string; title: string; live: boolean }) {
  const [open, setOpen] = useState(false);
  const [msg, setMsg] = useState("");
  const [busy, setBusy] = useState(false);
  if (!open) return <button className="btn" onClick={() => setOpen(true)} disabled={!live}>Register</button>;
  return (
    <form className="panel" style={{ display: "grid", gap: 10, width: "min(340px, 100%)" }} onSubmit={async (e) => {
      e.preventDefault(); setBusy(true); setMsg("");
      const fd = new FormData(e.currentTarget);
      const r = await fetch("/api/workshops/register", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ workshop: id, seats: Number(fd.get("seats")), customer: { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") || "" } }) });
      const j = await r.json().catch(() => ({}));
      if (!r.ok) { setMsg(j.error || "Could not register."); setBusy(false); return; }
      if (j.free) { setMsg(`Registered. Reference ${j.ref}.`); setBusy(false); return; }
      const res = await payWithRazorpay(j);
      setMsg(res.ok ? `Registered for ${title}. Reference ${j.ref}; confirmation sent by email.` : res.error); setBusy(false);
    }}>
      <input name="name" placeholder="Name" required aria-label="Name" />
      <input name="email" type="email" placeholder="Email" required aria-label="Email" />
      <input name="phone" type="tel" placeholder="Phone (optional)" aria-label="Phone" />
      <label className="field">Seats<input name="seats" type="number" min={1} max={10} defaultValue={1} /></label>
      <button className="btn" disabled={busy}>{busy ? "Processing…" : "Continue to payment"}</button>
      {msg && <p className="small" role="status">{msg}</p>}
    </form>
  );
}
