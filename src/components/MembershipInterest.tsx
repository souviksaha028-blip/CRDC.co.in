"use client";
import { useState } from "react";
import { useAccount } from "./Account";

export default function MembershipInterest({ plans }: { plans: { slug: string; name: string }[] }) {
  const acct = useAccount();
  const [state, setState] = useState<"idle" | "busy" | "ok" | string>("idle");
  async function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setState("busy");
    const r = await fetch("/api/membership", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(Object.fromEntries(f)) });
    const j = await r.json().catch(() => ({}));
    setState(r.ok ? "ok" : j.error || "Something went wrong. Please try again.");
  }
  if (state === "ok") return <p className="notice ok">Thank you. We will write to you when membership opens.</p>;
  return (
    <form className="form" onSubmit={submit}>
      <label className="field">Name<input name="name" required maxLength={120} defaultValue={acct.user?.name || ""} /></label>
      <label className="field">Email<input name="email" type="email" required maxLength={200} defaultValue={acct.user?.email || ""} /></label>
      <label className="field full">Plan<select name="plan_slug">{plans.map((p) => <option key={p.slug} value={p.slug}>{p.name}</option>)}</select></label>
      <label className="field full">Anything you would like from membership? <small>Optional</small><textarea name="note" maxLength={1000} /></label>
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="full"><button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Register interest"}</button></div>
      {state !== "idle" && state !== "busy" && <p className="notice err full" role="alert">{state}</p>}
    </form>
  );
}
