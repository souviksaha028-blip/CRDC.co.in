import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import { Folio, Html, PageHead } from "@/components/ui";
import { getFaqs, getSettings } from "@/lib/data";

export const metadata = { title: "Contact", description: "Contact CRDC for consultations, artworks, commissions, materials, collaborations and press." };

export default async function Contact() {
  const [s, faqs] = await Promise.all([getSettings(), getFaqs()]);
  return (
    <>
      <PageHead title="Contact" lede="Write to the studio for anything not covered by the booking and enquiry pages. Studio visits are by appointment." />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <div className="stack">
            <div className="card"><h3>Email</h3><p><a href={`mailto:${s.email}`}>{s.email}</a></p></div>
            <div className="card"><h3>Phone and WhatsApp</h3><p><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></p></div>
            <div className="card"><h3>Studio</h3><p>{s.location}</p></div>
          </div>
          <EnquiryForm kind="contact" submitLabel="Send message" fields={[{ name: "topic", label: "About", type: "select", options: ["General", "Artwork", "Consultation", "Commission", "Materials", "Press", "Teaching or talks"] }]} />
        </div>
      </section>
      <section className="band marble"><div className="wrap">
        <Folio n={1} label="Before you write">
          <h2 className="hang">Common questions</h2>
          <div className="faq">{faqs.slice(0, 6).map((f) => <details key={f.question}><summary>{f.question}</summary><Html html={f.answer_html} /></details>)}</div>
          <p style={{ marginTop: 18 }}><Link className="link-arrow" href="/faq">All questions</Link></p>
        </Folio>
      </div></section>
    </>
  );
}
