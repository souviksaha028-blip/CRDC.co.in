import { notFound } from "next/navigation";
import BookingFlow from "@/components/BookingFlow";
import { Html, PageHead } from "@/components/ui";
import { getBookingConfig, getService } from "@/lib/data";
import { hasDb, hasPayments } from "@/lib/env";
import { inr } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const f = await getService((await params).slug);
  return f ? { title: `Book: ${f.service.name}`, description: f.service.summary } : {};
}

export default async function Book({ params }: { params: Promise<{ slug: string }> }) {
  const found = await getService((await params).slug);
  if (!found) notFound();
  const { service: s, category } = found;
  const { settings } = await getBookingConfig();
  return (
    <>
      <PageHead title={s.name} lede={s.summary} crumbs={[["Consultancy", "/consultancy"], [category.name, `/consultancy#${category.slug}`]]}>
        <p className="muted" style={{ marginTop: 12 }}>{s.duration_min} minutes · {inr(s.price_inr)} · For {s.audience.toLowerCase()}</p>
      </PageHead>
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {s.description_html && <Html html={s.description_html} />}
          <BookingFlow
            service={{ slug: s.slug, name: s.name, duration_min: s.duration_min, modes: s.modes, price_inr: s.price_inr, topics: s.topics }}
            policy={settings.cancellation_policy || ""}
            address={settings.in_person_address || ""}
            live={hasDb() && hasPayments()}
          />
        </div>
      </section>
    </>
  );
}
