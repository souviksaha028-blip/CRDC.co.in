import EnquiryForm from "@/components/EnquiryForm";
import { PageHead, Plate } from "@/components/ui";

export const metadata = { title: "Commission a work", description: "Commission a portrait, painting, sculpture, marble work or installation from Souvik Saha. Every commission is quoted individually." };

const steps: [string, string][] = [
  ["Enquiry", "Tell us the idea, size, materials, budget and deadline, with reference photographs."],
  ["Conversation", "We discuss what is possible. For complex works, a paid consultation may come first."],
  ["Quotation", "You receive an individual quotation with stages, timeline and deposit. Nothing is priced automatically."],
  ["Deposit", "Accept the quotation and pay the deposit securely online. Work begins."],
  ["Making", "Progress photographs at agreed stages. Changes are discussed before they are made."],
  ["Delivery", "Balance paid on completion; crated, insured delivery with a certificate of authenticity."],
];

export default function Commission() {
  return (
    <>
      <PageHead title="Commission a work" lede="Portraits, paintings, sculpture, marble works, installations and concept-based projects, made for a person, a place or an idea." />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <Plate src="/media/works/elegance-of-decking-ii.webp" alt="Elegance of Decking II, gemstone ink on marble" ratio="2 / 3" />
          <div>
            <h2 className="hang">How a commission works</h2>
            <ol style={{ padding: 0, listStyle: "none", margin: 0 }}>{steps.map(([t, d], i) => (
              <li key={t} style={{ display: "grid", gridTemplateColumns: "48px minmax(0,1fr)", gap: 12, padding: "16px 0", borderTop: "1px solid var(--line)" }}>
                <span style={{ fontFamily: "var(--display)", fontSize: 28, color: "var(--ultra)" }}>{i + 1}</span><div><h4 style={{ margin: 0 }}>{t}</h4><p className="muted" style={{ margin: 0 }}>{d}</p></div>
              </li>))}
            </ol>
          </div>
        </div>
      </section>
      <section className="band marble">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Project enquiry</h2><p>Every commission is assessed personally and quoted individually. You pay nothing until you accept a quotation.</p></div>
          <EnquiryForm kind="commission" uploads submitLabel="Send project enquiry" messageLabel="Project description" fields={[
            { name: "type", label: "What would you like to commission?", type: "select", required: true, options: ["Portrait", "Painting", "Sculpture", "Marble artwork", "Custom installation", "Concept-based artwork", "Personalised artistic project"] },
            { name: "dimensions", label: "Desired dimensions", type: "text", placeholder: "e.g. 24 × 36 in, or a wall 3 m wide" },
            { name: "materials", label: "Preferred materials", type: "text", placeholder: "e.g. marble, natural pigment, canvas" },
            { name: "budget", label: "Budget range", type: "select", options: ["Under ₹50,000", "₹50,000 – ₹1,50,000", "₹1,50,000 – ₹5,00,000", "Above ₹5,00,000", "Not sure yet"] },
            { name: "deadline", label: "Deadline", type: "date" },
            { name: "delivery_location", label: "Delivery location", type: "text", placeholder: "City, country" },
          ]} />
        </div>
      </section>
    </>
  );
}
