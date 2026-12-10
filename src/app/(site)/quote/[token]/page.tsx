import { notFound } from "next/navigation";
import QuotePay from "@/components/QuotePay";
import { PageHead } from "@/components/ui";
import { hasDb, hasPayments } from "@/lib/env";
import { inr, longDate } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your quotation", robots: { index: false } };

type Line = { label: string; qty: number; unit_price_inr: number };

export default async function Quote({ params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!hasDb() || !/^[a-f0-9]{36}$/.test(token)) notFound();
  const { data: q } = await supabaseAdmin().from("quotes").select("*").eq("token", token).single();
  if (!q || q.status === "draft" || q.status === "cancelled") notFound();
  const deposit = Math.round((q.total_inr * q.deposit_percent) / 100);
  return (
    <>
      <PageHead title={q.title} lede={`Quotation ${q.ref}${q.valid_until ? ` · valid until ${longDate(q.valid_until)}` : ""}`} />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap split" style={{ gridTemplateColumns: "minmax(0,7fr) minmax(0,4fr)" }}>
          <div>
            <table className="cv-table"><tbody>
              {(q.lines as Line[]).map((l, i) => <tr key={i}><td style={{ width: "auto", whiteSpace: "normal", color: "var(--ink)" }}>{l.label}</td><td className="nowrap" style={{ width: 80, textAlign: "right" }}>× {l.qty}</td><td className="nowrap" style={{ textAlign: "right", width: 140 }}>{inr(l.qty * l.unit_price_inr)}</td></tr>)}
            </tbody></table>
            <div className="total" style={{ marginTop: 16 }}><span className="muted">Total</span><b>{inr(q.total_inr)}</b></div>
            {q.notes && <p className="muted" style={{ whiteSpace: "pre-wrap" }}>{q.notes}</p>}
          </div>
          <aside className="panel summary">
            <dl><dt>Deposit ({q.deposit_percent}%)</dt><dd>{inr(deposit)}</dd><dt>Balance on completion</dt><dd>{inr(q.total_inr - deposit)}</dd><dt>Status</dt><dd>{q.status.replace("_", " ")}</dd></dl>
            <QuotePay token={token} status={q.status} live={hasPayments()} deposit={deposit} balance={q.total_inr - deposit} />
          </aside>
        </div>
      </section>
    </>
  );
}
