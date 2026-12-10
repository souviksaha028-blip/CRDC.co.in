"use client";
import { useState } from "react";
import { saveBookingSettings, saveSettings } from "@/app/admin/actions";
import { uploadMedia } from "./upload";
import { NAV } from "@/lib/nav";
import { navToText, textToNav } from "@/lib/navText";

type Settings = Record<string, any>;
const COLOURS: [string, string][] = [["night", "Midnight (dark backgrounds, text)"], ["ultra", "Ultramarine (links, accents)"], ["ivory", "Ivory (page background)"], ["marble", "Marble white (panels)"], ["parchment", "Parchment (bands)"], ["gold", "Antique gold (fine details)"]];

function Status({ msg }: { msg: { ok: boolean; text: string } | null }) {
  return msg ? <span role="status" className={msg.ok ? "adm-ok" : "adm-err"}>{msg.text}</span> : null;
}

export default function SettingsForm({ initial, readOnly }: { initial: Settings; readOnly: boolean }) {
  const [s, setS] = useState<Settings>({ ...initial, seo: { ...initial.seo }, theme: { ...initial.theme } });
  const [social, setSocial] = useState((initial.social || []).map((x: { label: string; url: string }) => `${x.label} | ${x.url}`).join("\n"));
  const [epi, setEpi] = useState((initial.epigraphs || []).join("\n"));
  const [navText, setNavText] = useState(navToText(initial.nav?.length ? initial.nav : NAV));
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: string, v: unknown) => setS((o) => ({ ...o, [k]: v }));

  async function save(e: React.FormEvent) {
    e.preventDefault();
    const parsed = textToNav(navText);
    if (parsed.error) { setMsg({ ok: false, text: `Navigation: ${parsed.error}` }); return; }
    setBusy(true);
    const data = {
      nav: parsed.nav,
      ...s,
      social: social.split("\n").map((l: string) => l.split("|").map((x) => x.trim())).filter(([l, u]: string[]) => l && /^https:\/\//.test(u || "")).map(([label, url]: string[]) => ({ label, url })),
      epigraphs: epi.split("\n").map((x: string) => x.trim()).filter(Boolean),
    };
    const r = await saveSettings(data);
    setBusy(false); setMsg(r.ok ? { ok: true, text: "Saved. The website is updated." } : { ok: false, text: r.error || "Could not save." });
  }
  return (
    <form onSubmit={save} className="adm-form">
      <fieldset disabled={readOnly || busy}>
        <div className="adm-grid">
          <div className="adm-field"><label>Tagline</label><input value={s.tagline || ""} onChange={(e) => set("tagline", e.target.value)} /></div>
          <div className="adm-field"><label>Public email</label><input type="email" value={s.email || ""} onChange={(e) => set("email", e.target.value)} /></div>
          <div className="adm-field"><label>Phone</label><input value={s.phone || ""} onChange={(e) => set("phone", e.target.value)} /></div>
          <div className="adm-field"><label>Location</label><input value={s.location || ""} onChange={(e) => set("location", e.target.value)} /></div>
          <div className="adm-field full"><label>Announcement bar</label><input value={s.announcement || ""} onChange={(e) => set("announcement", e.target.value)} placeholder="Shown at the top of every page. Leave empty to hide." /></div>
          <div className="adm-field full"><label>Philosophy quotations</label><textarea rows={4} value={epi} onChange={(e) => setEpi(e.target.value)} /><small>One per line. The first appears on the home page opening; the second introduces the philosophy section.</small></div>
          <div className="adm-field full"><label>Social links</label><textarea rows={3} value={social} onChange={(e) => setSocial(e.target.value)} placeholder={"Instagram | https://instagram.com/…"} /><small>One per line: name | https address</small></div>
          <div className="adm-field full"><label>Founder portrait</label>
            <div className="adm-img-ctl"><input value={s.founder_portrait || ""} onChange={(e) => set("founder_portrait", e.target.value)} placeholder="Upload or paste an image address" />
              <label className="btn line small">Upload<input type="file" hidden accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (f) { try { set("founder_portrait", await uploadMedia(f)); } catch (er) { setMsg({ ok: false, text: (er as Error).message }); } } }} /></label></div>
          </div>
          <div className="adm-field full"><label>Search engine title</label><input value={s.seo?.title || ""} onChange={(e) => set("seo", { ...s.seo, title: e.target.value })} maxLength={70} /><small>{(s.seo?.title || "").length}/60 characters recommended</small></div>
          <div className="adm-field full"><label>Search engine description</label><textarea rows={3} value={s.seo?.description || ""} onChange={(e) => set("seo", { ...s.seo, description: e.target.value })} maxLength={200} /><small>{(s.seo?.description || "").length}/160 characters recommended</small></div>
        </div>
        <h3 className="adm-sub">Typography</h3>
        <div className="adm-grid">
          <div className="adm-field"><label htmlFor="hf">Heading typeface</label>
            <select id="hf" value={s.heading_font || "kutila"} onChange={(e) => set("heading_font", e.target.value)}>
              <option value="kutila">Kutila calligraphic (CRDC)</option>
              <option value="tiro">Classical serif (Tiro)</option>
            </select><small>Used for large page and section headings</small></div>
        </div>
        <h3 className="adm-sub">Navigation</h3>
        <p className="adm-muted">The main menu, one line each. A line on its own is a menu heading; lines under it starting with “-” are its items. Format: <code>Name | /link | short note</code>. A heading with a link (e.g. <code>Journal | /journal</code>) is a single link in the bar.</p>
        <div className="adm-field full"><textarea rows={18} value={navText} onChange={(e) => setNavText(e.target.value)} style={{ fontFamily: "ui-monospace, monospace", fontSize: 13 }} />
          <small><button type="button" className="linkbtn" onClick={() => setNavText(navToText(NAV))}>Restore the default menu</button></small></div>
        <h3 className="adm-sub">Colours</h3>
        <p className="adm-muted">Keep strong contrast between Midnight and Ivory so text stays readable.</p>
        <div className="adm-colours">
          {COLOURS.map(([k, label]) => (
            <label key={k} className="adm-colour"><input type="color" value={s.theme?.[k] || "#000000"} onChange={(e) => set("theme", { ...s.theme, [k]: e.target.value })} /> <span>{label}<small>{s.theme?.[k]}</small></span></label>
          ))}
        </div>
      </fieldset>
      {!readOnly && <div className="adm-savebar"><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save settings"}</button><Status msg={msg} /></div>}
    </form>
  );
}

export function BookingSettingsForm({ initial, readOnly }: { initial: Settings; readOnly: boolean }) {
  const [v, setV] = useState<Settings>(initial);
  const [busy, setBusy] = useState(false), [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const num = (k: string, label: string, hint: string) => (
    <div className="adm-field"><label htmlFor={k}>{label}</label><input id={k} type="number" min={0} value={v[k] ?? ""} onChange={(e) => setV({ ...v, [k]: e.target.value })} /><small>{hint}</small></div>
  );
  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const r = await saveBookingSettings(v);
    setBusy(false); setMsg(r.ok ? { ok: true, text: "Saved. New rules apply to the booking calendar now." } : { ok: false, text: r.error || "Could not save." });
  }
  return (
    <form onSubmit={save} className="adm-form">
      <fieldset disabled={readOnly || busy}>
        <div className="adm-grid three">
          {num("min_notice_hours", "Minimum notice (hours)", "How soon a client can book")}
          {num("horizon_days", "Booking window (days)", "How far ahead the calendar opens")}
          {num("buffer_min", "Break between sessions (min)", "Kept free after each consultation")}
          {num("max_per_day", "Maximum per day", "Consultations on one day")}
          {num("slot_step_min", "Start times every (min)", "e.g. 30 = 10:30, 11:00, 11:30")}
          {num("hold_minutes", "Payment hold (min)", "A slot is reserved this long while the client pays")}
          {num("change_cutoff_hours", "Free change cutoff (hours)", "Before this, clients may reschedule or cancel for a refund from their email link; after it, one reschedule only")}
          <div className="adm-field"><label htmlFor="tz">Studio time zone</label><input id="tz" value={v.timezone || ""} onChange={(e) => setV({ ...v, timezone: e.target.value })} /><small>Clients see times in their own zone</small></div>
          <div className="adm-field full"><label htmlFor="addr">In-person address</label><textarea id="addr" rows={2} value={v.in_person_address || ""} onChange={(e) => setV({ ...v, in_person_address: e.target.value })} /><small>Sent only in the confirmation email</small></div>
          <div className="adm-field full"><label htmlFor="cp">Cancellation and rescheduling policy</label><textarea id="cp" rows={4} value={v.cancellation_policy || ""} onChange={(e) => setV({ ...v, cancellation_policy: e.target.value })} /><small>Shown before payment and included in every confirmation</small></div>
        </div>
      </fieldset>
      {!readOnly && <div className="adm-savebar"><button className="btn" disabled={busy}>{busy ? "Saving…" : "Save booking rules"}</button><Status msg={msg} /></div>}
    </form>
  );
}
