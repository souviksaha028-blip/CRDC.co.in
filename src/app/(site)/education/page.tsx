import Link from "next/link";
import EnquiryForm from "@/components/EnquiryForm";
import WorkshopRegister from "@/components/WorkshopRegister";
import { PageHead } from "@/components/ui";
import { getWorkshops } from "@/lib/data";
import { hasPayments } from "@/lib/env";
import { dateTime, inr } from "@/lib/format";

export const revalidate = 120;
export const metadata = { title: "Education and workshops", description: "Drawing, painting, natural pigment, marble, sculpture, conservation and portfolio workshops at CRDC, for individuals and groups." };

export default async function Education() {
  const ws = await getWorkshops();
  const scheduled = ws.filter((w) => w.starts_at && w.id);
  const programmes = ws.filter((w) => !w.starts_at);
  return (
    <>
      <PageHead title="Education" lede="CRDC began in a small-town art school. Teaching is part of its purpose: rigorous drawing, honest material knowledge, and room to experiment, for individuals, groups, schools and institutions." />
      {scheduled.length > 0 && (
        <section className="band tight" style={{ paddingTop: 0 }}><div className="wrap">
          <h2 className="hang">Upcoming</h2>
          {scheduled.map((w) => (
            <article key={w.slug} className="service-row">
              <div><div style={{ fontFamily: "var(--display)", fontSize: 26, color: "var(--ultra)" }}>{dateTime(w.starts_at!)}</div><p className="meta">{w.location} · {w.mode === "online" ? "Online" : "In person"}</p></div>
              <div><h3>{w.title}</h3><p className="muted">{w.summary}</p></div>
              <div style={{ display: "grid", gap: 10, justifyItems: "end" }}><div className="price">{w.price_inr ? inr(w.price_inr) : "Free"}</div><WorkshopRegister id={w.id!} title={w.title} live={hasPayments() || !w.price_inr} /></div>
            </article>
          ))}
        </div></section>
      )}
      <section className="band marble"><div className="wrap">
        <div className="sec-head"><h2 className="hang">Programmes</h2><p>Offered to individuals and groups, at the studio, online, or at your school or institution. Dates are published here as they are scheduled.</p></div>
        <div className="grid4">{programmes.map((w) => <div key={w.slug} className="card"><p className="label" style={{ margin: 0 }}>{w.kind}</p><h3>{w.title}</h3><p className="muted small">{w.summary}</p><p className="small">{w.group_size}</p></div>)}</div>
      </div></section>
      <section className="band"><div className="wrap split">
        <div><h2 className="hang">Request a programme</h2><p className="muted">For a private session, a group, a school or an institution. Individual tutoring is also available through <Link href="/consultancy#drawing">consultancy</Link>.</p></div>
        <EnquiryForm kind="contact" subject="Education programme request" submitLabel="Send request" messageLabel="What would you like to learn, and for whom?" fields={[
          { name: "programme", label: "Programme", type: "select", options: programmes.map((p) => p.title).concat("Something else") },
          { name: "format", label: "Format", type: "select", options: ["Individual", "Small group (2–6)", "Group (7–20)", "School or institution"] },
        ]} />
      </div></section>
    </>
  );
}
