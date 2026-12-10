"use client";
import { useEffect, useState } from "react";

type Day = { date: string; slots: { start: string; end: string }[] };
type Props = { refCode: string; token: string; service: string; mode: string; tz: string; canReschedule: boolean; canCancel: boolean; reason: string };

const fmt = (iso: string, tz: string, o: Intl.DateTimeFormatOptions) => new Intl.DateTimeFormat("en-IN", { timeZone: tz, ...o }).format(new Date(iso));

/** Reschedule or cancel from the private link in the confirmation email. The server re-checks every rule. */
export default function BookingManage(p: Props) {
  const [days, setDays] = useState<Day[] | null>(null);
  const [day, setDay] = useState<string>("");
  const [slot, setSlot] = useState<string>("");
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ kind: "ok" | "err"; text: string } | null>(null);
  const [confirmCancel, setConfirmCancel] = useState(false);

  useEffect(() => {
    if (!p.canReschedule) return;
    fetch(`/api/slots?service=${encodeURIComponent(p.service)}&mode=${encodeURIComponent(p.mode)}`).then((r) => r.json()).then((j) => {
      setDays(j.days || []); if (j.days?.[0]) setDay(j.days[0].date);
    }).catch(() => setDays([]));
  }, [p.canReschedule, p.service, p.mode]);

  async function send(action: "cancel" | "reschedule") {
    setBusy(true); setMsg(null);
    const r = await fetch("/api/bookings/manage", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ref: p.refCode, token: p.token, action, start: action === "reschedule" ? slot : undefined }) });
    const j = await r.json().catch(() => ({}));
    setBusy(false);
    if (!r.ok) return setMsg({ kind: "err", text: j.error || "Something went wrong. Please try again or write to the studio." });
    setMsg({ kind: "ok", text: action === "cancel" ? (j.refunded ? "Cancelled. Your full refund has been issued; an email is on its way." : "Cancelled. The studio will issue your refund within two working days.") : "Done. Your new time is confirmed and an email is on its way." });
    setTimeout(() => location.reload(), 2500);
  }

  if (msg?.kind === "ok") return <p className="notice ok" role="status">{msg.text}</p>;
  const current = days?.find((d) => d.date === day);
  return (
    <div className="stack">
      <p className="notice">{p.reason}</p>
      {p.canReschedule && (
        <div className="stack">
          <h3 className="h3">Choose a new time</h3>
          <p className="small muted">Times are shown in your time zone ({p.tz}).</p>
          {days === null ? <p className="muted">Loading available times…</p> : days.length === 0 ? <p className="muted">No times are open at the moment. Please write to the studio.</p> : (
            <>
              <div className="days" role="group" aria-label="Day">
                {days.map((d) => (
                  <button key={d.date} type="button" className="day" aria-pressed={d.date === day} onClick={() => { setDay(d.date); setSlot(""); }}>
                    <span>{fmt(d.slots[0].start, p.tz, { weekday: "short" })}</span><b>{fmt(d.slots[0].start, p.tz, { day: "numeric" })}</b><span>{fmt(d.slots[0].start, p.tz, { month: "short" })}</span>
                  </button>
                ))}
              </div>
              <div className="slots" role="group" aria-label="Time">
                {current?.slots.map((s) => <button key={s.start} type="button" className="chip" aria-pressed={s.start === slot} onClick={() => setSlot(s.start)}>{fmt(s.start, p.tz, { hour: "numeric", minute: "2-digit" })}</button>)}
              </div>
              <div><button className="btn" disabled={!slot || busy} onClick={() => send("reschedule")}>{busy ? "Saving…" : "Move my session to this time"}</button></div>
            </>
          )}
        </div>
      )}
      {p.canCancel && (
        <div className="stack" style={{ borderTop: "1px solid var(--line)", paddingTop: 20 }}>
          <h3 className="h3">Cancel</h3>
          {!confirmCancel ? <div><button className="btn line" onClick={() => setConfirmCancel(true)}>Cancel this booking</button></div> : (
            <div className="row"><span>Cancel and receive a full refund?</span><button className="btn" disabled={busy} onClick={() => send("cancel")}>{busy ? "Cancelling…" : "Yes, cancel"}</button><button className="linkbtn" onClick={() => setConfirmCancel(false)}>Keep my booking</button></div>
          )}
        </div>
      )}
      {msg?.kind === "err" && <p className="notice err" role="alert">{msg.text}</p>}
    </div>
  );
}
