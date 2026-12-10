"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export default function LoginForm({ next }: { next: string }) {
  const [email, setEmail] = useState(""), [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const db = supabaseBrowser();

  async function withPassword(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const { error } = await db.auth.signInWithPassword({ email, password });
    setBusy(false);
    if (error) return setMsg({ ok: false, text: error.message === "Invalid login credentials" ? "Email or password is not right." : error.message });
    location.href = next;
  }
  async function withLink() {
    if (!email) return setMsg({ ok: false, text: "Enter your email first." });
    setBusy(true); setMsg(null);
    const { error } = await db.auth.signInWithOtp({ email, options: { shouldCreateUser: false, emailRedirectTo: `${location.origin}/admin/auth/callback?next=${encodeURIComponent(next)}` } });
    setBusy(false);
    setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "If this email belongs to a staff account, a sign-in link is on its way." });
  }
  return (
    <form onSubmit={withPassword} className="adm-stack">
      <label className="field">Email<input type="email" autoComplete="username" value={email} onChange={(e) => setEmail(e.target.value)} required /></label>
      <label className="field">Password<input type="password" autoComplete="current-password" value={password} onChange={(e) => setPassword(e.target.value)} /></label>
      <button className="btn" disabled={busy || !password}>Sign in</button>
      <button type="button" className="btn line" disabled={busy} onClick={withLink}>Email me a sign-in link instead</button>
      {msg && <p role="status" className={msg.ok ? "adm-ok" : "adm-err"}>{msg.text}</p>}
    </form>
  );
}
