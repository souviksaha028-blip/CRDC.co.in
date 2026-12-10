"use client";
import { useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

type Mode = "signin" | "signup" | "reset";
export default function AccountAuth({ next, initialMode = "signin" }: { next: string; initialMode?: Mode }) {
  const [mode, setMode] = useState<Mode>(initialMode);
  const [f, setF] = useState({ name: "", email: "", password: "" });
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const cb = (to: string) => `${location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const db = supabaseBrowser();
    if (mode === "signin") {
      const { error } = await db.auth.signInWithPassword({ email: f.email, password: f.password });
      setBusy(false);
      if (error) return setMsg({ ok: false, text: error.message === "Invalid login credentials" ? "Email or password is not right." : error.message === "Email not confirmed" ? "Please confirm your email first: open the link we sent you." : error.message });
      location.href = next;
    } else if (mode === "signup") {
      if (f.password.length < 8) { setBusy(false); return setMsg({ ok: false, text: "Choose a password of at least 8 characters." }); }
      const { data, error } = await db.auth.signUp({ email: f.email, password: f.password, options: { data: { full_name: f.name }, emailRedirectTo: cb(next) } });
      setBusy(false);
      if (error) return setMsg({ ok: false, text: error.message });
      if (data.session) location.href = next;
      else setMsg({ ok: true, text: `Almost there. We have sent a confirmation link to ${f.email}. Open it to finish creating your account.` });
    } else {
      const { error } = await db.auth.resetPasswordForEmail(f.email, { redirectTo: cb("/account/password") });
      setBusy(false);
      setMsg(error ? { ok: false, text: error.message } : { ok: true, text: "If an account uses this email, a link to set a new password is on its way." });
    }
  }
  return (
    <form onSubmit={submit} className="stack-form">
      <div className="tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "signin"} className={mode === "signin" ? "on" : ""} onClick={() => { setMode("signin"); setMsg(null); }}>Sign in</button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setMsg(null); }}>Create account</button>
      </div>
      {mode === "signup" && <label className="field">Your name<input value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} required autoComplete="name" /></label>}
      <label className="field">Email<input type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required autoComplete="email" /></label>
      {mode !== "reset" && (
        <label className="field">Password{mode === "signup" && <small>At least 8 characters</small>}
          <input type="password" value={f.password} onChange={(e) => setF({ ...f, password: e.target.value })} required minLength={mode === "signup" ? 8 : undefined} autoComplete={mode === "signup" ? "new-password" : "current-password"} />
        </label>
      )}
      <button className="btn" disabled={busy}>{busy ? "Please wait…" : mode === "signin" ? "Sign in" : mode === "signup" ? "Create account" : "Send reset link"}</button>
      {mode === "signin" && <button type="button" className="linkbtn" onClick={() => { setMode("reset"); setMsg(null); }}>Forgot your password?</button>}
      {mode === "reset" && <button type="button" className="linkbtn" onClick={() => setMode("signin")}>Back to sign in</button>}
      {msg && <p role="status" className={`notice ${msg.ok ? "ok" : "err"}`}>{msg.text}</p>}
    </form>
  );
}
