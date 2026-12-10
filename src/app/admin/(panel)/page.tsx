import Link from "next/link";
import { supabaseUser } from "@/lib/supabase/server";
import { hasEmail, hasPayments } from "@/lib/env";
import { dateTime, inr } from "@/lib/format";

export default async function Overview() {
  const db = await supabaseUser();
  const now = new Date().toISOString();
  const week = new Date(Date.now() + 7 * 864e5).toISOString();
  const count = (t: string, f: (q: any) => any) => f(db.from(t).select("id", { count: "exact", head: true })).then((r: { count: number | null }) => r.count || 0);
  const [upcoming, newEnq, toShip, attention, quotesOut, monthPaid] = await Promise.all([
    db.from("bookings").select("id, ref, starts_at, mode, services(name), customers(name)").eq("status", "confirmed").gte("starts_at", now).lte("starts_at", week).order("starts_at").limit(12),
    count("enquiries", (q) => q.eq("status", "new")),
    count("orders", (q) => q.in("status", ["paid", "packed"])),
    Promise.all([count("bookings", (q) => q.eq("status", "needs_attention")), count("orders", (q) => q.eq("status", "needs_attention"))]).then(([a, b]) => a + b),
    count("quotes", (q) => q.in("status", ["sent", "accepted", "deposit_paid"])),
    db.from("payments").select("amount_inr").eq("status", "captured").gte("created_at", new Date(new Date().getFullYear(), new Date().getMonth(), 1).toISOString()),
  ]);
  const revenue = (monthPaid.data || []).reduce((t, p) => t + (p.amount_inr || 0), 0);
  const checks = [
    { ok: true, label: "Database connected" },
    { ok: hasPayments(), label: "Razorpay keys", fix: "Add NEXT_PUBLIC_RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET; until then visitors cannot pay and bookings cannot be confirmed." },
    { ok: !!process.env.RAZORPAY_WEBHOOK_SECRET, label: "Razorpay webhook", fix: "Add RAZORPAY_WEBHOOK_SECRET so payments are confirmed even if a visitor closes the window." },
    { ok: hasEmail(), label: "Email (Resend)", fix: "Add RESEND_API_KEY and EMAIL_FROM; until then confirmations and receipts are not emailed." },
    { ok: !!process.env.STUDIO_NOTIFY_EMAIL, label: "Studio notifications", fix: "Add STUDIO_NOTIFY_EMAIL to be told about new bookings, orders and enquiries." },
  ];
  type B = { id: string; ref: string; starts_at: string; mode: string; services: { name: string } | null; customers: { name: string } | null };
  return (
    <div className="adm-page">
      <header className="adm-head"><h1>Overview</h1><p>What needs you this week.</p></header>
      <div className="adm-stats">
        <Link href="/admin/c/enquiries?status=new" className="adm-stat"><b>{newEnq}</b><span>New enquiries</span></Link>
        <Link href="/admin/c/orders?status=paid" className="adm-stat"><b>{toShip}</b><span>Orders to pack or ship</span></Link>
        <Link href="/admin/c/quotes" className="adm-stat"><b>{quotesOut}</b><span>Open quotations</span></Link>
        <Link href="/admin/c/payments" className="adm-stat"><b>{inr(revenue) || "₹0"}</b><span>Received this month</span></Link>
        {attention > 0 && <Link href="/admin/c/bookings?status=needs_attention" className="adm-stat warn"><b>{attention}</b><span>Need attention (paid but could not be confirmed)</span></Link>}
      </div>

      <section className="adm-card">
        <div className="adm-card-head"><h2>Consultations in the next 7 days</h2><Link href="/admin/c/bookings">All bookings</Link></div>
        {(upcoming.data as unknown as B[] || []).length ? (
          <table className="adm-table"><tbody>
            {(upcoming.data as unknown as B[]).map((b) => (
              <tr key={b.id}><td>{dateTime(b.starts_at, "Asia/Kolkata")}</td><td>{b.services?.name}</td><td>{b.customers?.name}</td><td>{b.mode === "online" ? "Online" : "In person"}</td><td><Link href={`/admin/c/bookings/${b.id}`}>{b.ref}</Link></td></tr>
            ))}
          </tbody></table>
        ) : <p className="adm-muted">No confirmed consultations this week.</p>}
      </section>

      <div className="adm-two">
        <section className="adm-card">
          <h2>Quick actions</h2>
          <div className="adm-quick">
            <Link href="/admin/c/journal/new">Write a journal entry</Link>
            <Link href="/admin/c/artworks/new">Add an artwork</Link>
            <Link href="/admin/c/research/new">Start a research project</Link>
            <Link href="/admin/c/gallery/new">Add to the gallery</Link>
            <Link href="/admin/c/closures/new">Block a date (holiday)</Link>
            <Link href="/admin/c/quotes/new">Prepare a quotation</Link>
          </div>
        </section>
        <section className="adm-card">
          <h2>Connections</h2>
          <ul className="adm-checks">
            {checks.map((c) => <li key={c.label} className={c.ok ? "ok" : "no"}><b>{c.ok ? "Connected" : "Not set up"}</b> {c.label}{!c.ok && <small>{c.fix}</small>}</li>)}
          </ul>
        </section>
      </div>
    </div>
  );
}
