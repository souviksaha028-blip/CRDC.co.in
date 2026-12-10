import Link from "next/link";
import { Folio, Html, PageHead, Plate } from "@/components/ui";
import { getBlocks, getHistory, getSettings, items, pairs, plain } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "About CRDC", description: "The origin, mission, vision and history of CRDC, an institution for art, material, research and perception." };

export default async function About() {
  const [history, b, settings] = await Promise.all([getHistory(), getBlocks("about"), getSettings()]);
  const epigraphs = settings.epigraphs;
  return (
    <>
      <PageHead title={b.lede.title} lede={plain(b.lede.body_html)} />

      <section className="band flush-top">
        <div className="wrap">
          <Folio n={1} label="Origin">
          <div className="split">
          <div><Plate src="/media/works/strata-of-becoming.webp" alt="Strata of Becoming, mixed media on marble" ratio="10 / 7" /></div>
          <div>
            <h2 className="hang">{b.origin.title}</h2>
            <Html html={b.origin.body_html} />
          </div>
        </div>
        </Folio>
        </div>
      </section>

      <section className="band on-dark">
        <div className="wrap">
          <Folio n={2} label="Mission and vision">
          <div className="grid2">
          <div><h2 className="hang hang-gold">{b.mission.title}</h2><p className="lede">{plain(b.mission.body_html)}</p></div>
          <div><h2 className="hang hang-gold">{b.vision.title}</h2><p className="lede">{plain(b.vision.body_html)}</p></div>
        </div>
        </Folio>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <Folio n={3} label="Philosophy">
          <div className="sec-head"><h2 className="hang">{b.philosophy.title}</h2><p className="epigraph" style={{ margin: 0 }}>“{epigraphs[0]}”</p></div>
          <div className="grid3">
            {pairs(b.philosophy.body_html).map(([t, d]) => <div key={t} className="card"><h3>{t}</h3><p className="muted">{d}</p></div>)}
          </div>
        </Folio>
        </div>
      </section>

      <section className="band marble" id="history">
        <div className="wrap">
          <Folio n={4} label="History">
          <div className="sec-head"><h2 className="hang">Institutional history</h2><p>A record that grows: milestones, memories and developments are added as CRDC continues.</p></div>
          <div className="timeline">
            {history.map((h, i) => (
              <article key={i} className="tl-item">
                <div><div className="when">{h.date_label}</div><div className="kind">{h.kind === "memory" ? "Memory" : h.kind === "development" ? "Development" : "Milestone"}</div></div>
                <div><h3>{h.title}</h3><Html html={h.body_html} className="muted" /></div>
                <div>{h.image_url && <Plate src={h.image_url} alt={h.title} ratio="4 / 3" sizes="280px" />}</div>
              </article>
            ))}
          </div>
        </Folio>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <Folio n={5} label="Objectives">
          <div className="split">
          <h2 className="hang">{b.objectives.title}</h2>
          <div>
            <ul className="prose" style={{ paddingLeft: 20 }}>{items(b.objectives.body_html).map((o) => <li key={o}>{o}</li>)}</ul>
            <div className="row" style={{ marginTop: 24 }}><Link className="btn" href="/founder">Meet the founder</Link><Link className="btn line" href="/collaborate">Work with CRDC</Link></div>
          </div>
        </div>
        </Folio>
        </div>
      </section>
    </>
  );
}
