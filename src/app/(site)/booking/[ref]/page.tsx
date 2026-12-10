import Link from "next/link";
import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { hasDb } from "@/lib/env";
import { dateTime, inr } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking", robots: { index: false } };

export default async function BookingDone({ params }: { params: Promise<{ ref: string }> }) {
  const { ref } = await params;
  if (!hasDb() || !/^CRDC-B-[A-Z2-9]{6}$/.test(ref)) notFound();
  const { data: b } = await supabaseAdmin().from("bookings").select("ref, status, starts_at, ends_at, mode, price_inr, customer_timezone, services(name)").eq("ref", ref).single();
  if (!b) notFound();
  const svc = b.services as unknown as { name: string };
  const confirmed = b.status === "confirmed";
  return (
    <>
      <PageHead title={confirmed ? "Your consultation is confirmed" : b.status === "held" ? "Waiting for payment confirmation" : "Booking status"} lede={confirmed ? "A confirmation and receipt have been sent to your email." : b.status === "held" ? "If you completed payment, this page will update within a minute. Refresh to check." : "The studio will contact you about this booking."} />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap"><div className="panel summary" style={{ maxWidth: 560 }}>
          <dl>
            <dt>Reference</dt><dd>{b.ref}</dd>
            <dt>Session</dt><dd>{svc?.name}</dd>
            <dt>When</dt><dd>{dateTime(b.starts_at, b.customer_timezone || "Asia/Kolkata")}</dd>
            <dt>Format</dt><dd>{b.mode === "online" ? "Online (link by email)" : "In person"}</dd>
            <dt>Fee</dt><dd>{inr(b.price_inr)}</dd>
            <dt>Status</dt><dd>{b.status.replace("_", " ")}</dd>
          </dl>
          <p className="small muted">To reschedule or cancel, reply to your confirmation email quoting {b.ref}. See the <Link href="/policies/refunds">cancellation policy</Link>.</p>
        </div></div>
      </section>
    </>
  );
}
