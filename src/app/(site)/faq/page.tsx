import Link from "next/link";
import { Folio, Html, PageHead } from "@/components/ui";
import { getFaqs } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Questions", description: "How consultations, bookings, artwork purchases, commissions, custom materials and research work at CRDC." };

export default async function Faq() {
  const faqs = await getFaqs();
  const topics = Array.from(new Set(faqs.map((f) => f.topic)));
  return (
    <>
      <PageHead title="Questions" lede="How consultations, purchases, commissions and research work at CRDC. If your question is not here, write to us." crumbs={[["CRDC", "/"], ["Institution", "/about"]]} />
      <section className="band flush-top">
        <div className="wrap">
          {topics.map((t, i) => (
            <div key={t} id={t.toLowerCase().replace(/[^a-z]+/g, "-")} style={{ marginBottom: 56 }}>
              <Folio n={i + 1} label={t}>
                <div className="faq">
                  {faqs.filter((f) => f.topic === t).map((f) => (
                    <details key={f.question}><summary>{f.question}</summary><Html html={f.answer_html} /></details>
                  ))}
                </div>
              </Folio>
            </div>
          ))}
          <Folio n={topics.length + 1} label="Still unsure">
            <div className="row"><Link className="btn" href="/contact">Write to us</Link><Link className="btn line" href="/policies/refunds">Refunds and cancellation</Link></div>
          </Folio>
        </div>
      </section>
    </>
  );
}
