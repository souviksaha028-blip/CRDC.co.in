import Link from "next/link";
import { Folio, Html, PageHead, Plate } from "@/components/ui";
import { getHistory, getProjects } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Archive", description: "Exhibitions, projects, collaborations and milestones of CRDC and its founder Souvik Saha." };

export default async function Archive() {
  const [projects, history] = await Promise.all([getProjects(), getHistory()]);
  const years = Array.from(new Set(projects.map((p) => p.year || 0))).sort((a, b) => b - a);
  return (
    <>
      <PageHead title="Archive" lede="A record kept as the institution grows: exhibitions, projects and collaborations, and the milestones and memories behind them." crumbs={[["CRDC", "/"], ["Institution", "/about"]]} />
      <section className="band flush-top">
        <div className="wrap">
          <Folio n={1} label="Exhibitions and projects">
            {years.map((y) => (
              <div key={y} className="tl-item" style={{ gridTemplateColumns: "170px minmax(0, 1fr)" }}>
                <div className="when">{y || "Undated"}</div>
                <ul className="acct-list">
                  {projects.filter((p) => (p.year || 0) === y).map((p) => (
                    <li key={p.slug}><span><b style={{ fontWeight: 500 }}>{p.title}</b>{p.partners && <span className="muted"> · {p.partners}</span>}</span><span>{p.kind}</span></li>
                  ))}
                </ul>
              </div>
            ))}
          </Folio>
        </div>
      </section>
      <section className="band marble">
        <div className="wrap">
          <Folio n={2} label="Institutional history">
            <div className="timeline">
              {history.map((h, i) => (
                <article key={i} className="tl-item">
                  <div><div className="when">{h.date_label}</div><div className="kind caps">{h.kind}</div></div>
                  <div><h3>{h.title}</h3><Html html={h.body_html} className="muted" /></div>
                  <div>{h.image_url && <Plate src={h.image_url} alt={h.title} ratio="4 / 3" sizes="280px" />}</div>
                </article>
              ))}
            </div>
            <Link className="link-arrow" href="/founder">Founder’s full CV</Link>
          </Folio>
        </div>
      </section>
    </>
  );
}
