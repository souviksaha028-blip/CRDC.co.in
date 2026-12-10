import Link from "next/link";
import { EvidenceBadge, PageHead, Plate } from "@/components/ui";
import { getResearch } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Research archive", description: "The CRDC material laboratory: natural and mineral pigments, dyes, marble staining, light and shadow, ageing and transformation. Notes published as the research develops." };

const SUBJECTS = ["Natural pigments", "Mineral pigments", "Organic dyes", "Marble surface treatment", "Colour penetration", "Material ageing", "Conservation chemistry", "Polymer chemistry", "Surface interaction", "Light and shadow", "Absorption and reflection", "Material transformation", "Historical techniques"];

export default async function Laboratory() {
  const projects = await getResearch();
  return (
    <>
      <PageHead title="The material laboratory" lede="Research published as it happens, including unfinished work. Each project and note carries a label so that a guess is never mistaken for a result." dark>
        <div className="row" style={{ marginTop: 24, gap: 10 }}><EvidenceBadge e="hypothesis" /><span className="small muted">an idea to be tested</span><EvidenceBadge e="preliminary" /><span className="small muted">observed in the studio, not yet measured</span><EvidenceBadge e="verified" /><span className="small muted">tested, repeatable, documented</span></div>
      </PageHead>
      <section className="band">
        <div className="wrap">
          <div style={{ display: "grid", gap: 48 }}>
            {projects.map((r, i) => (
              <article key={r.slug} className="grid2" style={{ alignItems: "center" }}>
                <div style={{ order: i % 2 }}>{r.images[0] && <Link href={`/laboratory/${r.slug}`}><Plate src={r.images[0].url} alt={r.images[0].alt} ratio="16 / 10" /></Link>}</div>
                <div>
                  <p className="label" style={{ marginBottom: 8 }}>{r.subject}</p>
                  <h2 style={{ fontSize: 34 }}><Link href={`/laboratory/${r.slug}`} style={{ textDecoration: "none" }}>{r.title}</Link></h2>
                  <p className="muted">{r.abstract}</p>
                  <div className="row"><EvidenceBadge e={r.evidence} /><Link className="link-arrow" href={`/laboratory/${r.slug}`}>Read the project</Link></div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>
      <section className="band parchment">
        <div className="wrap split">
          <div><h2 className="hang">Fields of study</h2><Link className="link-arrow" href="/laboratory/encyclopedia">Material encyclopedia</Link></div>
          <ul className="topics" style={{ fontSize: 18, gap: "10px 22px" }}>{SUBJECTS.map((s) => <li key={s}>{s}</li>)}</ul>
        </div>
      </section>
      <section className="band">
        <div className="wrap split">
          <div><h2 className="hang">Submit research</h2><p className="muted">Researchers, conservators and students may propose notes, experiments or papers for the archive. Submissions are reviewed and credited.</p></div>
          <div className="row"><Link className="btn" href="/collaborate#submit">Research submission</Link><Link className="btn line" href="/materials">Request a custom material</Link></div>
        </div>
      </section>
    </>
  );
}
