"use client";
import { useMemo, useState } from "react";
import type { MaterialPrice } from "@/lib/data";
import { uploadFiles } from "./pay";

const APPLICATIONS = ["Painting", "Sculpture", "Marble or stone", "Textile", "Paper", "Wall / mural", "Conservation", "Research"];
const SURFACES = ["Canvas", "Paper", "Wood panel", "Marble", "Other stone", "Plaster / lime", "Fabric", "Metal", "Not sure"];
const inr = (n: number) => "₹" + Math.round(n).toLocaleString("en-IN");

export default function MaterialConfigurator({ categories, pricing }: { categories: { value: string; label: string }[]; pricing: MaterialPrice[] }) {
  const [c, setC] = useState({ category: "", application: "", surface: "", colour: "#7a3b22", colourNote: "", quantity: "", unit: "g", complexity: "standard", technical: "", delivery: "" });
  const [state, setState] = useState<"idle" | "busy" | "done">("idle");
  const [err, setErr] = useState(""); const [ref, setRef] = useState("");
  const set = (k: keyof typeof c) => (e: { target: { value: string } }) => setC({ ...c, [k]: e.target.value });

  const estimate = useMemo(() => {
    if (c.category === "research" || c.complexity === "research") return null;
    const rule = pricing.find((p) => p.category === c.category && !p.quote_only && p.base_price_inr);
    const q = Number(c.quantity);
    if (!rule || !q || rule.unit !== c.unit) return null;
    const mult = rule.complexity?.[c.complexity];
    if (mult == null) return null;
    const base = rule.base_price_inr! * q * mult;
    return { low: base * 0.9, high: base * 1.2, lead: rule.lead_time_days, min: rule.min_qty };
  }, [c, pricing]);

  if (state === "done") return <div className="notice ok"><b>Request received.</b> Reference {ref}. The laboratory will review your requirements and send a quotation by email. Nothing is charged until you accept it.</div>;

  return (
    <form className="split cfg-split" onSubmit={async (e) => {
      e.preventDefault(); setErr("");
      const fd = new FormData(e.currentTarget);
      if (!c.category || !c.application || !c.surface) { setErr("Please choose a material, an application and a surface."); return; }
      setState("busy");
      try {
        const files = (fd.getAll("files") as File[]).filter((f) => f.size);
        const attachments = files.length ? await uploadFiles(files) : [];
        const label = categories.find((x) => x.value === c.category)?.label || c.category;
        const r = await fetch("/api/enquiries", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
          kind: "material", subject: label, attachments, message: c.technical || `Request for ${label}`,
          details: { material: label, application: c.application, surface: c.surface, colour: `${c.colour} ${c.colourNote}`.trim(), quantity: `${c.quantity} ${c.unit}`, complexity: c.complexity, delivery_location: c.delivery, ...(estimate ? { indicative_estimate: `${inr(estimate.low)}–${inr(estimate.high)}` } : {}) },
          customer: { name: fd.get("name"), email: fd.get("email"), phone: fd.get("phone") || "", country: fd.get("country") || "" },
        }) });
        const j = await r.json().catch(() => ({}));
        if (!r.ok) throw new Error(j.error || "Could not send.");
        setRef(j.ref); setState("done");
      } catch (e2) { setErr((e2 as Error).message); setState("idle"); }
    }}>
      <div style={{ display: "grid", gap: 36 }}>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend><h2 style={{ fontSize: 26 }}>1. Material</h2></legend>
          <div className="chips">{categories.map((x) => <button type="button" key={x.value} className="chip" aria-pressed={c.category === x.value} onClick={() => setC({ ...c, category: x.value })}>{x.label}</button>)}</div>
        </fieldset>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend><h2 style={{ fontSize: 26 }}>2. Use</h2></legend>
          <div className="form">
            <label className="field">Intended application<select value={c.application} onChange={set("application")}><option value="">Choose…</option>{APPLICATIONS.map((a) => <option key={a}>{a}</option>)}</select></label>
            <label className="field">Surface type<select value={c.surface} onChange={set("surface")}><option value="">Choose…</option>{SURFACES.map((a) => <option key={a}>{a}</option>)}</select></label>
            <label className="field">Desired colour<div className="row" style={{ flexWrap: "nowrap" }}><input type="color" value={c.colour} onChange={set("colour")} style={{ width: 64, padding: 4 }} aria-label="Colour" /><input value={c.colourNote} onChange={set("colourNote")} placeholder="Describe it: e.g. cool red earth, translucent" /></div></label>
            <label className="field">Complexity<select value={c.complexity} onChange={set("complexity")}><option value="standard">Standard: an established recipe</option><option value="advanced">Advanced: adapted to your surface</option><option value="research">Research: new development</option></select></label>
            <label className="field">Quantity<div className="row" style={{ flexWrap: "nowrap" }}><input type="number" min="0" step="any" value={c.quantity} onChange={set("quantity")} /><select value={c.unit} onChange={set("unit")} style={{ width: 110 }}><option value="g">grams</option><option value="kg">kg</option><option value="ml">ml</option><option value="l">litres</option><option value="sqft">sq ft</option><option value="sample">samples</option></select></div></label>
            <label className="field">Delivery location<input value={c.delivery} onChange={set("delivery")} placeholder="City, country" /></label>
            <label className="field full">Technical requirements<textarea value={c.technical} onChange={set("technical")} placeholder="Lightfastness, binder, opacity, penetration into stone, indoor or outdoor use, safety limits…" /></label>
            <label className="field full">Reference photographs <small>optional</small><input name="files" type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" /></label>
          </div>
        </fieldset>
        <fieldset style={{ border: 0, padding: 0, margin: 0 }}><legend><h2 style={{ fontSize: 26 }}>3. Your details</h2></legend>
          <div className="form">
            <label className="field">Name<input name="name" required autoComplete="name" /></label>
            <label className="field">Email<input name="email" type="email" required autoComplete="email" /></label>
            <label className="field">Phone <small>optional</small><input name="phone" type="tel" /></label>
            <label className="field">Country<input name="country" /></label>
          </div>
        </fieldset>
      </div>
      <aside className="panel summary sticky">
        <h3>Your request</h3>
        <dl>
          <dt>Material</dt><dd>{categories.find((x) => x.value === c.category)?.label || "—"}</dd>
          <dt>For</dt><dd>{c.application || "—"}{c.surface ? ` on ${c.surface.toLowerCase()}` : ""}</dd>
          <dt>Colour</dt><dd><span style={{ display: "inline-block", width: 14, height: 14, background: c.colour, verticalAlign: -2, marginRight: 6, border: "1px solid #0002" }} />{c.colourNote || c.colour}</dd>
          <dt>Quantity</dt><dd>{c.quantity ? `${c.quantity} ${c.unit}` : "—"}</dd>
        </dl>
        <div className="total"><span className="muted">{estimate ? "Indicative estimate" : "Price"}</span><b style={{ fontSize: estimate ? 26 : 22 }}>{estimate ? `${inr(estimate.low)}–${inr(estimate.high)}` : "By quotation"}</b></div>
        <p className="small muted">{estimate ? `An estimate, not a price. Final quotation follows review${estimate.lead ? `; typical lead time ${estimate.lead} days` : ""}.` : "Research and custom development are always quoted individually after the laboratory reviews your requirements."}</p>
        <button className="btn" style={{ width: "100%" }} disabled={state === "busy"}>{state === "busy" ? "Sending…" : "Request quotation"}</button>
        {err && <p className="notice err small" role="alert">{err}</p>}
      </aside>
    </form>
  );
}
