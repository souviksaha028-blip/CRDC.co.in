import Link from "next/link";
import { notFound } from "next/navigation";
import BookingManage from "@/components/BookingManage";
import { Folio, PageHead } from "@/components/ui";
import { changeRights } from "@/lib/booking/policy";
import { hasDb } from "@/lib/env";
import { dateTime, inr } from "@/lib/format";
import { supabaseAdmin } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";
export const metadata = { title: "Your booking", robots: { index: false } };

export default async function Booking({ params, searchParams }: { params: Promise<{ ref: string }>; searchParams: Promise<{ t?: string }> }) {
  const [{ ref }, { t }] = await Promise.all([params, searchParams]);
  if (!hasDb() || !/^CRDC-B-[A-Z2-9]{6}$/.test(ref)) notFound();
  const db = supabaseAdmin();
  const { data: b } = await db.from("bookings").select("ref, status, starts_at, ends_at, mode, price_inr, customer_timezone, manage_token, reschedule_count, services(name, slug)").eq("ref", ref).single();
  if (!b) notFound();
  const svc = b.services as unknown as { name: string; slug: string };
  const tz = b.customer_timezone || "Asia/Kolkata";
  const confirmed = b.status === "confirmed";
  const canManage = !!t && /^[a-f0-9]{16,128}$/.test(t) && t === b.manage_token;
  let rights = null;
  if (canManage) {
    const { data: bs } = await db.from("booking_settings").select("change_cutoff_hours").eq("id", 1).single();
    rights = changeRights(b, bs?.change_cutoff_hours ?? 48);
  }
  const title = b.status === "cancelled" ? "This booking is cancelled" : confirmed ? "Your consultation is confirmed" : b.status === "held" ? "Waiting for payment confirmation" : "Booking status";
  const lede = confirmed ? "A confirmation and receipt have been sent to your email." : b.status === "held" ? "If you completed payment, this page will update within a minute. Refresh to check." : b.status === "cancelled" ? "If a refund is due, it has been issued or will be within two working days." : "The studio will contact you about this booking.";
  return (
    <>
      <PageHead title={title} lede={lede} />
      <section className="band flush-top">
        <div className="wrap">
          <Folio n={1} label="Booking">
            <div className="split">
              <div className="panel summary">
                <dl>
                  <dt>Reference</dt><dd>{b.ref}</dd>
                  <dt>Session</dt><dd>{svc?.name}</dd>
                  <dt>When</dt><dd>{dateTime(b.starts_at, tz)}</dd>
                  <dt>Format</dt><dd>{b.mode === "online" ? "Online (link by email)" : "In person"}</dd>
                  <dt>Fee</dt><dd>{inr(b.price_inr)}</dd>
                  <dt>Status</dt><dd style={{ textTransform: "capitalize" }}>{b.status.replace("_", " ")}</dd>
                </dl>
                <p className="small muted" style={{ margin: 0 }}>See the <Link href="/policies/refunds">cancellation policy</Link>.</p>
              </div>
              <div>
                {canManage && rights ? (
                  <BookingManage refCode={b.ref} token={t!} service={svc.slug} mode={b.mode} tz={tz} {...rights} />
                ) : confirmed ? (
                  <p className="muted">To reschedule or cancel, use the “Reschedule or cancel” button in your confirmation email, or reply to it quoting {b.ref}.</p>
                ) : null}
              </div>
            </div>
          </Folio>
        </div>
      </section>
    </>
  );
}
