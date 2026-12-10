"use client";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { useAccount } from "./Account";
import { payWithRazorpay, uploadFiles } from "./pay";

type Svc = { slug: string; name: string; duration_min: number; modes: string[]; price_inr: number; topics: string[] };
type Day = { date: string; slots: { start: string; end: string }[] };
const inr = (n: number) => "₹" + n.toLocaleString("en-IN");

export default function BookingFlow({ service, policy, address, live }: { service: Svc; policy: string; address: string; live: boolean }) {
  const router = useRouter();
  const localTz = useMemo(() => Intl.DateTimeFormat().resolvedOptions().timeZone || "Asia/Kolkata", []);
  const [studioTz, setStudioTz] = useState("Asia/Kolkata");
  const [showTz, setShowTz] = useState(localTz);
  const [mode, setMode] = useState(service.modes[0]);
  const [days, setDays] = useState<Day[] | null>(null);
  const [date, setDate] = useState<string>("");
  const [start, setStart] = useState<string>("");
  const [files, setFiles] = useState<File[]>([]);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "err" | "ok" | "warn"; text: string } | null>(null);
  const [f, setF] = useState({ name: "", email: "", phone: "", country: "", requirement: "", agree: false });
  const acct = useAccount();
  useEffect(() => { if (acct.user) setF((x) => (x.email ? x : { ...x, name: x.name || acct.user!.name, email: acct.user!.email })); }, [acct.user]);

  const load = async () => {
    setDays(null); setStart("");
    const r = await fetch(`/api/slots?service=${service.slug}&mode=${mode}`, { cache: "no-store" });
    const j = await r.json();
    setStudioTz(j.timezone || "Asia/Kolkata");
    setDays(j.days || []);
    setDate((d) => (j.days || []).some((x: Day) => x.date === d) ? d : (j.days?.[0]?.date ?? ""));
  };
  useEffect(() => { load(); /* eslint-disable-next-line react-hooks/exhaustive-deps */ }, [mode]);

  const fmtTime = (iso: string) => new Date(iso).toLocaleTimeString("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: showTz });
  const fmtDay = (d: string, o: Intl.DateTimeFormatOptions) => new Date(d + "T12:00:00Z").toLocaleDateString("en-GB", { ...o, timeZone: "UTC" });
  const slots = days?.find((d) => d.date === date)?.slots ?? [];
  const chosen = slots.find((s) => s.start === start);
  const ready = chosen && f.name.trim().length > 1 && /\S+@\S+\.\S+/.test(f.email) && f.requirement.trim().length >= 10 && f.agree;

  async function submit() {
    if (!ready || !live) return;
    setBusy(true); setMsg(null);
    try {
      const attachments = files.length ? await uploadFiles(files) : [];
      const r = await fetch("/api/bookings", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({
        service: service.slug, mode, start, timezone: localTz, requirement: f.requirement, attachments, agree: f.agree,
        customer: { name: f.name, email: f.email, phone: f.phone, country: f.country },
      }) });
      const j = await r.json();
      if (!r.ok) { setMsg({ kind: "err", text: j.error }); if (j.code === "SLOT_TAKEN") load(); return; }
      setMsg({ kind: "warn", text: `Your time is held for ${j.holdMinutes} minutes while you pay.` });
      const res = await payWithRazorpay(j);
      if (res.ok) router.push(`/booking/${j.ref}`);
      else setMsg({ kind: "err", text: `${res.error} Your time stays held for a few minutes; you can try again.` });
    } catch (e) {
      setMsg({ kind: "err", text: (e as Error).message });
    } finally { setBusy(false); }
  }

  return (
    <div className="split" style={{ gridTemplateColumns: "minmax(0, 7fr) minmax(0, 4fr)" }}>
      <div className="stack" style={{ display: "grid", gap: 40 }}>
        <section aria-labelledby="s1">
          <h2 id="s1" style={{ fontSize: 28 }}>1. Format</h2>
          <div className="chips" role="group" aria-label="Format">
            {service.modes.map((m) => <button key={m} type="button" className="chip" aria-pressed={mode === m} onClick={() => setMode(m)}>{m === "online" ? "Online video call" : "In person at the studio"}</button>)}
          </div>
          {mode === "in_person" && address && <p className="small muted" style={{ marginTop: 10 }}>{address}</p>}
        </section>

        <section aria-labelledby="s2">
          <div className="between"><h2 id="s2" style={{ fontSize: 28, margin: 0 }}>2. Date and time</h2>
            <label className="field" style={{ minWidth: 220 }}><span>Show times in</span>
              <select value={showTz} onChange={(e) => setShowTz(e.target.value)}>
                <option value={localTz}>Your time ({localTz})</option>
                {localTz !== studioTz && <option value={studioTz}>Studio time ({studioTz})</option>}
              </select>
            </label>
          </div>
          {days === null ? <p className="muted">Loading available times…</p> : days.length === 0 ? <p className="notice warn">No times are open in the coming weeks. Please write to the studio and we will find one.</p> : (
            <>
              <div className="days" role="group" aria-label="Available dates" style={{ marginTop: 16 }}>
                {days.map((d) => (
                  <button key={d.date} type="button" className="day" aria-pressed={date === d.date} onClick={() => { setDate(d.date); setStart(""); }}>
                    <span>{fmtDay(d.date, { weekday: "short" })}</span><b>{fmtDay(d.date, { day: "numeric" })}</b><span>{fmtDay(d.date, { month: "short" })}</span>
                  </button>
                ))}
              </div>
              <div className="slots" role="group" aria-label="Available times" style={{ marginTop: 16 }}>
                {slots.map((s) => <button key={s.start} type="button" className="chip" aria-pressed={start === s.start} onClick={() => setStart(s.start)}>{fmtTime(s.start)}</button>)}
              </div>
              <p className="small muted" style={{ marginTop: 10 }}>Only genuinely free times are shown. Dates follow the studio calendar.</p>
            </>
          )}
        </section>

        <section aria-labelledby="s3">
          <h2 id="s3" style={{ fontSize: 28 }}>3. About you and your work</h2>
          <div className="form">
            <label className="field">Full name<input autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
            <label className="field">Email<input type="email" autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
            <label className="field">Phone or WhatsApp <small>optional</small><input type="tel" autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
            <label className="field">Country<input autoComplete="country-name" value={f.country} onChange={(e) => setF({ ...f, country: e.target.value })} /></label>
            <label className="field full">What would you like to work on?<textarea value={f.requirement} placeholder={`For example: ${service.topics.slice(0, 2).join(", ").toLowerCase()}…`} onChange={(e) => setF({ ...f, requirement: e.target.value })} /></label>
            <label className="field full">Reference images or documents <small>optional · up to 8 files, 20 MB each · JPG, PNG, WebP, HEIC, PDF</small>
              <input type="file" multiple accept="image/jpeg,image/png,image/webp,image/heic,application/pdf" onChange={(e) => setFiles(Array.from(e.target.files || []))} />
            </label>
            <label className="check full"><input type="checkbox" checked={f.agree} onChange={(e) => setF({ ...f, agree: e.target.checked })} /><span>I have read the <a href="/policies/refunds" target="_blank">cancellation and rescheduling policy</a> and the <a href="/policies/privacy" target="_blank">privacy policy</a>.</span></label>
          </div>
        </section>
      </div>

      <aside className="panel summary sticky" aria-label="Summary">
        <h3>{service.name}</h3>
        <dl>
          <dt>Format</dt><dd>{mode === "online" ? "Online" : "In person"}</dd>
          <dt>Length</dt><dd>{service.duration_min} min</dd>
          <dt>Date</dt><dd>{chosen ? new Date(chosen.start).toLocaleDateString("en-GB", { weekday: "short", day: "numeric", month: "long", timeZone: showTz }) : "—"}</dd>
          <dt>Time</dt><dd>{chosen ? `${fmtTime(chosen.start)}–${fmtTime(chosen.end)}` : "—"}</dd>
        </dl>
        <div className="total"><span className="muted">Fee</span><b>{inr(service.price_inr)}</b></div>
        <button className="btn" style={{ width: "100%" }} disabled={!ready || busy || !live} onClick={submit}>{busy ? "Processing…" : "Pay and confirm"}</button>
        <p className="small muted" style={{ marginTop: 12 }}>Secure payment by Razorpay: UPI, cards, net banking, and international cards where enabled. CRDC never sees or stores your card details.</p>
        {!live && <p className="notice warn small">Online booking opens once the studio connects its payment account. Until then, please write to the studio to arrange a session.</p>}
        {msg && <p className={`notice ${msg.kind} small`} role="status">{msg.text}</p>}
        {policy && <p className="small muted">{policy}</p>}
      </aside>
    </div>
  );
}
