"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";
export default function NewPassword() {
  const [p, setP] = useState(""), [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  return (
    <form className="stack-form" onSubmit={async (e) => {
      e.preventDefault(); if (p.length < 8) return setMsg({ ok: false, text: "Use at least 8 characters." });
      setBusy(true); const { error } = await supabaseBrowser().auth.updateUser({ password: p }); setBusy(false);
      if (error) return setMsg({ ok: false, text: error.message.includes("session") ? "This page needs the link from your reset email. Request a new one from the sign-in page." : error.message });
      setMsg({ ok: true, text: "Password changed." }); setTimeout(() => (location.href = "/account"), 900);
    }}>
      <label className="field">New password<input type="password" value={p} onChange={(e) => setP(e.target.value)} minLength={8} required autoComplete="new-password" /></label>
      <button className="btn" disabled={busy}>Save password</button>
      {msg && <p role="status" className={`notice ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}
    </form>
  );
}
