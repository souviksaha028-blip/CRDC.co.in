"use client";
import { useState } from "react";
import { useAccount } from "./Account";
import { uploadFiles } from "./pay";

export type Field =
  | { name: string; label: string; type: "text" | "email" | "number" | "date" | "textarea"; required?: boolean; hint?: string; full?: boolean; placeholder?: string }
  | { name: string; label: string; type: "select"; options: string[]; required?: boolean; hint?: string; full?: boolean }
  | { name: string; label: string; type: "multi"; options: string[]; hint?: string; full?: boolean }
  | { name: string; label: string; type: "hidden"; value: string };

/** Generic enquiry form: commission, materials, collaboration, contact, research submission, artwork. */
export default function EnquiryForm({ kind, subject, fields = [], messageLabel = "Message", uploads = false, submitLabel = "Send" }: {
  kind: string; subject?: string; fields?: Field[]; messageLabel?: string; uploads?: boolean; submitLabel?: string;
}) {
  const acct = useAccount();
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState("");
  const [ref, setRef] = useState("");
  const [multi, setMulti] = useState<Record<string, string[]>>({});

  if (state === "done") return <div className="notice ok" role="status"><b>Thank you.</b> Your reference is {ref}. A copy has been sent to your email, and the studio will reply personally.</div>;

  return (
    <form className="form" noValidate onSubmit={async (e) => {
      e.preventDefault();
      const fd = new FormData(e.currentTarget);
      setErr(""); setState("busy");
      try {
        const details: Record<string, string | string[]> = {};
        for (const f of fields) {
          if (f.type === "multi") { if (multi[f.name]?.length) details[f.name] = multi[f.name]; continue; }
          const v = f.type === "hidden" ? f.value : String(fd.get(f.name) || "").trim();
          if ("required" in f && f.required && !v) throw new Error(`Please fill in “${f.label}”.`);
          if (v) details[f.name] = v;
        }
        const files = uploads ? (fd.getAll("files") as File[]).filter((f) => f.size) : [];
        const attachments = files.length ? await uploadFiles(files) : [];
        const r = await fetch("/api/enquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
          kind, subject, details, attachments, message: fd.get("message"), website: fd.get("website") || "",
          customer: { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") || "", country: fd.get("country") || "" },
        }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Could not send. Please try again.");
        setRef(j.ref); setState("done");
      } catch (e2) { setErr((e2 as Error).message); setState("idle"); }
    }}>
      <label className="field">Name<input key={`n-${acct.user?.email}`} name="name" required autoComplete="name" defaultValue={acct.user?.name} /></label>
      <label className="field">Email<input key={`e-${acct.user?.email}`} name="email" type="email" required autoComplete="email" defaultValue={acct.user?.email} /></label>
      <label className="field">Phone or WhatsApp <small>optional</small><input name="phone" type="tel" autoComplete="tel" /></label>
      <label className="field">Country<input name="country" autoComplete="country-name" /></label>
      {fields.map((f) => {
        if (f.type === "hidden") return null;
        const cls = `field ${f.full ? "full" : ""}`;
        if (f.type === "multi") return (
          <fieldset key={f.name} className={cls} style={{ border: 0, padding: 0, margin: 0 }}>
            <legend style={{ marginBottom: 8 }}>{f.label}{f.hint && <small> · {f.hint}</small>}</legend>
            <div className="chips">{f.options.map((o) => { const on = multi[f.name]?.includes(o); return <button type="button" key={o} className="chip" aria-pressed={!!on} onClick={() => setMulti({ ...multi, [f.name]: on ? multi[f.name].filter((x) => x !== o) : [...(multi[f.name] || []), o] })}>{o}</button>; })}</div>
          </fieldset>
        );
        return (
          <label key={f.name} className={cls}>{f.label}{f.hint && <small>{f.hint}</small>}
            {f.type === "select" ? <select name={f.name} required={f.required} defaultValue=""><option value="" disabled>Choose…</option>{f.options.map((o) => <option key={o}>{o}</option>)}</select>
              : f.type === "textarea" ? <textarea name={f.name} required={f.required} placeholder={f.placeholder} />
              : <input name={f.name} type={f.type} required={f.required} placeholder={f.placeholder} />}
          </label>
        );
      })}
      <label className="field full">{messageLabel}<textarea name="message" required minLength={10} /></label>
      {uploads && <label className="field full">Reference photographs or documents <small>optional · up to 8 files, 20 MB each</small><input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" /></label>}
      <input className="hp" name="website" tabIndex={-1} autoComplete="off" aria-hidden="true" />
      <div className="full row">
        <button className="btn" disabled={state === "busy"}>{state === "busy" ? "Sending…" : submitLabel}</button>
        <span className="small muted">Your details are used only to reply. <a href="/policies/privacy">Privacy</a></span>
      </div>
      {err && <p className="notice err full" role="alert">{err}</p>}
    </form>
  );
}
