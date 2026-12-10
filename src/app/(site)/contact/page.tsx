import EnquiryForm from "@/components/EnquiryForm";
import { PageHead } from "@/components/ui";
import { faqs } from "@/content/seed";
import { getSettings } from "@/lib/data";

export const metadata = { title: "Contact", description: "Contact CRDC for consultations, artworks, commissions, materials, collaborations and press." };

export default async function Contact() {
  const s = await getSettings();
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
      <section className="band ivory"><div className="wrap">
        <h2 className="hang">Questions</h2>
        <div className="grid2" style={{ marginTop: 24 }}>{faqs.map(([q, a]) => <div key={q} className="card"><h3>{q}</h3><p className="muted">{a}</p></div>)}</div>
      </div></section>
    </>
  );
}
