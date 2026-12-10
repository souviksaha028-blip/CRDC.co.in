import Link from "next/link";
import { faqs } from "@/content/seed";
import { PageHead } from "@/components/ui";
import { getBookingConfig, getCategories } from "@/lib/data";
import { inr } from "@/lib/format";

export const revalidate = 300;
export const metadata = { title: "Consultancy", description: "Book a one-to-one visual arts consultation with CRDC: painting, drawing, sculpture, material research, conservation assessment, portfolio and research mentoring." };

export default async function Consultancy() {
  const [cats, { settings }] = await Promise.all([getCategories(), getBookingConfig()]);
  return (
    <>
      <PageHead title="Visual arts consultancy" lede="One-to-one sessions with Souvik Saha, online or at the studio. Choose a session, pick a time that suits you in your own time zone, pay securely, and receive written notes afterwards.">
        <nav className="chips" aria-label="Categories" style={{ marginTop: 28 }}>{cats.map((c) => <a key={c.slug} className="chip" href={`#${c.slug}`} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>{c.name}</a>)}</nav>
      </PageHead>
      {cats.map((c, i) => (
        <section key={c.slug} id={c.slug} className={`band tight ${i % 2 ? "ivory" : ""}`}>
          <div className="wrap">
            <div className="sec-head"><h2 className="hang">{c.name}</h2><p>{c.intro}</p></div>
            {c.services.map((s) => (
              <article className="service-row" key={s.slug}>
                <div>
                  <h3><Link href={`/consultancy/${s.slug}`} style={{ textDecoration: "none" }}>{s.name}</Link></h3>
                  <p className="meta">{s.duration_min} minutes · {s.modes.map((m) => (m === "online" ? "Online" : "In person")).join(" or ")}</p>
                </div>
                <div>
                  <p style={{ margin: 0 }}>{s.summary}</p>
                  <ul className="topics">{s.topics.map((t) => <li key={t}>{t}</li>)}</ul>
                  <p className="small muted" style={{ margin: "10px 0 0" }}>For: {s.audience}</p>
                </div>
                <div style={{ display: "grid", gap: 12, justifyItems: "end" }}>
                  <div className="price">{s.requires_quote ? "On quotation" : <>from {inr(s.price_inr)}</>}</div>
                  <Link className="btn" href={`/consultancy/${s.slug}`}>{s.requires_quote ? "Enquire" : "Book"}</Link>
                </div>
              </article>
            ))}
          </div>
        </section>
      ))}
      <section className="band on-dark">
        <div className="wrap grid2">
          <div><h2 className="hang hang-gold">Before you book</h2><p className="lede">{settings.cancellation_policy}</p><p className="muted">Consultations and condition assessments are advice. Physical restoration or conservation work is never included in a session fee; where it is appropriate, it is quoted separately.</p><Link className="link-arrow" href="/policies/refunds">Refund and cancellation policy</Link></div>
          <div>{faqs.slice(0, 3).map(([q, a]) => <details key={q} style={{ borderTop: "1px solid #ffffff30", padding: "14px 0" }}><summary style={{ cursor: "pointer", fontFamily: "var(--display)", fontSize: 21 }}>{q}</summary><p className="muted" style={{ marginTop: 10 }}>{a}</p></details>)}</div>
        </div>
      </section>
    </>
  );
}
