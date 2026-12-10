import EnquiryForm from "@/components/EnquiryForm";
import { PageHead, Plate } from "@/components/ui";
import { collaborationKinds, collaboratorTypes } from "@/content/seed";

export const metadata = { title: "Collaborate", description: "Joint research, exhibitions, workshops, residencies, publications and institutional partnerships with CRDC." };

export default function Collaborate() {
  return (
    <>
      <PageHead title="Collaborate" lede="CRDC is built to exchange knowledge. We welcome artists, researchers, art schools, universities, museums, conservators, architects, designers, material scientists and cultural organisations." />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap split">
          <Plate src="/media/studio/detail-panorama.webp" alt="Detail of an etched marble panel" ratio="4 / 3" />
          <div className="grid2" style={{ gap: 28 }}>
            <div><h3>Who we work with</h3><ul className="topics" style={{ display: "grid", gap: 6 }}>{collaboratorTypes.map((t) => <li key={t}>{t}</li>)}</ul></div>
            <div><h3>Forms of collaboration</h3><ul className="topics" style={{ display: "grid", gap: 6 }}>{collaborationKinds.map((t) => <li key={t}>{t}</li>)}</ul></div>
          </div>
        </div>
      </section>
      <section className="band marble"><div className="wrap">
        <div className="sec-head"><h2 className="hang">Collaboration enquiry</h2><p>Tell us who you are and what you have in mind. We reply to every proposal.</p></div>
        <EnquiryForm kind="collaboration" uploads submitLabel="Send proposal" messageLabel="Your proposal" fields={[
          { name: "organisation", label: "Organisation or affiliation", type: "text" },
          { name: "you_are", label: "You are", type: "select", options: collaboratorTypes },
          { name: "forms", label: "Kind of collaboration", type: "multi", options: collaborationKinds, full: true },
          { name: "timeline", label: "Timeline", type: "text", placeholder: "e.g. spring 2027" },
          { name: "website", label: "Website or portfolio link", type: "text" },
        ]} />
      </div></section>
      <section className="band" id="submit"><div className="wrap">
        <div className="sec-head"><h2 className="hang">Research submission</h2><p>Propose a note, experiment or paper for the CRDC research archive. Submissions are reviewed, labelled for evidence, and credited to their authors.</p></div>
        <EnquiryForm kind="research_submission" uploads submitLabel="Submit for review" messageLabel="Abstract" fields={[
          { name: "title", label: "Title", type: "text", required: true, full: true },
          { name: "field", label: "Field", type: "text", placeholder: "e.g. mineral pigments, stone conservation" },
          { name: "stage", label: "Stage", type: "select", options: ["Hypothesis", "Preliminary observations", "Completed study"] },
        ]} />
      </div></section>
    </>
  );
}
