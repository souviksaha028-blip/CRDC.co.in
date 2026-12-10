import { notFound } from "next/navigation";
import { EvidenceBadge, Html, PageHead, Plate } from "@/components/ui";
import { getResearchProject } from "@/lib/data";
import { longDate } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const r = await getResearchProject((await params).slug);
  return r ? { title: r.title, description: r.abstract } : {};
}

export default async function Project({ params }: { params: Promise<{ slug: string }> }) {
  const r = await getResearchProject((await params).slug);
  if (!r) notFound();
  const parts: [string, string | undefined][] = [["Background", r.background_html], ["Methodology", r.methodology_html], ["Experimental process", r.process_html], ["Observations", r.observations_html], ["Results", r.results_html], ["Future possibilities", r.future_html], ["References and publications", r.references_html]];
  return (
    <>
      <PageHead title={r.title} crumbs={[["Laboratory", "/laboratory"], [r.subject, "/laboratory"]]}>
        <div className="row" style={{ marginTop: 8 }}><EvidenceBadge e={r.evidence} /><span className="small muted">Stage: {r.stage}</span></div>
      </PageHead>
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap split" style={{ gridTemplateColumns: "minmax(0,4fr) minmax(0,7fr)" }}>
          <aside className="sticky" style={{ display: "grid", gap: 20 }}>
            {r.images[0] && <Plate src={r.images[0].url} alt={r.images[0].alt} ratio="4 / 5" sizes="(max-width: 860px) 100vw, 35vw" />}
            <div className="panel small"><b>Materials</b><p style={{ margin: "6px 0 0" }}>{r.materials}</p></div>
          </aside>
          <div className="prose">
            <h2>Abstract</h2><p>{r.abstract}</p>
            <h2>Research question</h2><blockquote>{r.question}</blockquote>
            {parts.filter(([, v]) => v).map(([t, v]) => <div key={t}><h2>{t}</h2><Html html={v!} className="" /></div>)}
            {r.notes.length > 0 && (
              <>
                <h2>Laboratory notes</h2>
                {r.notes.map((n, i) => (
                  <article key={i} className="card" style={{ marginTop: 20 }}>
                    <div className="between"><h3 style={{ margin: 0 }}>{n.title}</h3><EvidenceBadge e={n.evidence} /></div>
                    <p className="meta-line">{longDate(n.noted_on)}</p>
                    <Html html={n.body_html} className="" />
                  </article>
                ))}
              </>
            )}
            <p className="small muted" style={{ marginTop: 32 }}>Studio observations are not presented as scientific proof. Where findings are verified, the method and evidence are given.</p>
          </div>
        </div>
      </section>
    </>
  );
}
