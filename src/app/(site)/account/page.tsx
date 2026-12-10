import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHead } from "@/components/ui";
import { hasDb } from "@/lib/env";
import { supabaseAdmin, supabaseUser } from "@/lib/supabase/server";
import { dateTime, inr, longDate } from "@/lib/format";
import AccountCart from "@/components/AccountCart";
import { signOutVisitor } from "./actions";

export const metadata = { title: "Your account", robots: { index: false } };
export const dynamic = "force-dynamic";

type Row = Record<string, any>;
const KIND: Record<string, string> = { commission: "Commission", material: "Custom material", collaboration: "Collaboration", contact: "Message", research_submission: "Research submission", artwork: "Artwork enquiry" };

export default async function Account() {
  if (!hasDb()) redirect("/account/login");
  const db = await supabaseUser();
  const { data: { user } } = await db.auth.getUser();
  if (!user) redirect("/account/login");
  const { data: profile } = await db.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();

  // Records are matched by the account's confirmed email, read on the server only.
  let bookings: Row[] = [], orders: Row[] = [], enquiries: Row[] = [];
  let customerName = "";
  if (user.email_confirmed_at && process.env.SUPABASE_SERVICE_ROLE_KEY) {
    const admin = supabaseAdmin();
    const { data: c } = await admin.from("customers").select("id, name").eq("email", user.email!.toLowerCase()).maybeSingle();
    if (c) {
      customerName = c.name || "";
      const [b, o, e] = await Promise.all([
        admin.from("bookings").select("ref, starts_at, status, mode, meeting_link, services(name)").eq("customer_id", c.id).in("status", ["confirmed", "completed", "cancelled", "needs_attention"]).order("starts_at", { ascending: false }).limit(20),
        admin.from("orders").select("ref, created_at, total_inr, status").eq("customer_id", c.id).neq("status", "pending_payment").order("created_at", { ascending: false }).limit(20),
        admin.from("enquiries").select("ref, kind, created_at, status, subject").eq("customer_id", c.id).order("created_at", { ascending: false }).limit(20),
      ]);
      bookings = b.data || []; orders = o.data || []; enquiries = e.data || [];
    }
  }
  const name = profile?.full_name || (user.user_metadata?.full_name as string) || customerName || "";
  const first = name.split(" ")[0];
  const now = Date.now();
  const upcoming = bookings.filter((b) => b.status === "confirmed" && new Date(b.starts_at).getTime() > now).reverse();

  return (
    <>
      <PageHead title={first ? `Welcome, ${first}` : "Welcome"} lede={`Signed in as ${user.email}.`} />
      <section className="band tight">
        <div className="wrap" style={{ display: "grid", gap: 28 }}>
          <div className="acct-actions">
            <Link className="btn" href="/consultancy">Book a consultation</Link>
            <Link className="btn line" href="/collection">Browse artworks</Link>
            <Link className="btn line" href="/collaborate">Request to collaborate</Link>
            <Link className="btn line" href="/commission">Commission a work</Link>
            {profile?.role && <Link className="btn line" href="/admin">Open the admin dashboard</Link>}
          </div>

          <div className="acct-grid">
            <div className="panel"><h2 className="h3">Your cart</h2><AccountCart /></div>

            <div className="panel">
              <h2 className="h3">Consultations</h2>
              {upcoming.length ? (
                <ul className="acct-list">{upcoming.map((b) => (
                  <li key={b.ref}><span><Link href={`/booking/${b.ref}`}>{b.services?.name}</Link><br /><small className="muted">{dateTime(b.starts_at)}{b.meeting_link && <> · <a href={b.meeting_link}>Join</a></>}</small></span><span>{b.mode === "online" ? "Online" : "In person"}</span></li>
                ))}</ul>
              ) : <p className="muted">No upcoming consultations.</p>}
              {bookings.length > upcoming.length && <details><summary className="small">Past and cancelled</summary><ul className="acct-list">{bookings.filter((b) => !upcoming.includes(b)).map((b) => <li key={b.ref}><span>{b.services?.name}<br /><small className="muted">{longDate(b.starts_at)}</small></span><span>{String(b.status).replace("_", " ")}</span></li>)}</ul></details>}
            </div>

            <div className="panel">
              <h2 className="h3">Orders</h2>
              {orders.length ? <ul className="acct-list">{orders.map((o) => <li key={o.ref}><span><Link href={`/order/${o.ref}`}>{o.ref}</Link><br /><small className="muted">{longDate(o.created_at)} · {inr(o.total_inr)}</small></span><span>{String(o.status).replace("_", " ")}</span></li>)}</ul> : <p className="muted">No orders yet.</p>}
            </div>

            <div className="panel">
              <h2 className="h3">Requests</h2>
              {enquiries.length ? <ul className="acct-list">{enquiries.map((e) => <li key={e.ref}><span>{KIND[e.kind] || e.kind}{e.subject ? `: ${e.subject}` : ""}<br /><small className="muted">{e.ref} · {longDate(e.created_at)}</small></span><span>{String(e.status).replace("_", " ")}</span></li>)}</ul> : <p className="muted">Commission, material and collaboration requests you send appear here.</p>}
            </div>
          </div>

          {!user.email_confirmed_at && <p className="notice warn">Please confirm your email address to see your bookings and orders here.</p>}
          <form action={signOutVisitor}><button className="linkbtn">Sign out</button></form>
        </div>
      </section>
    </>
  );
}
