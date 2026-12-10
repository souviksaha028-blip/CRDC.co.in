import Link from "next/link";
import { founder } from "@/content/seed";
import { Html, PageHead, Plate, WorkCard } from "@/components/ui";
import { getSettings, getArtworks, getBlocks, getCv, getResearch, items, plain } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Souvik Saha, founder", description: "Souvik Saha: Indian visual artist, painter, researcher and material experimenter. CV, exhibitions, awards, research and artist statement." };

const sections: [string, string][] = [["position", "Positions and practice"], ["education", "Education"], ["exhibition", "Exhibitions"], ["award", "Awards and recognition"], ["workshop", "Workshops"]];

export default async function Founder() {
  const [cv, works, research, b] = await Promise.all([getCv(), getArtworks(), getResearch(), getBlocks("founder")]);
  const portrait = (await getSettings()).founder_portrait || founder.portrait;
  return (
    <>
      <PageHead title={b.intro.title} lede={plain(b.intro.body_html)} crumbs={[["Institution", "/about"], ["Founder", "/founder"]]} />
      <section className="band tight">
        <div className="wrap split">
          <div>
            {portrait ? <Plate src={portrait} alt="Souvik Saha" ratio="4 / 5" /> : <Plate src="/media/works/untitled-framed.webp" alt="Untitled, mixed media on marble, 2024, by Souvik Saha" ratio="6 / 5" />}
            <ul className="topics" style={{ marginTop: 24 }}>{items(b.areas.body_html).map((a) => <li key={a}>{a}</li>)}</ul>
          </div>
          <Html html={b.bio.body_html} />
        </div>
      </section>

      <section className="band on-dark">
        <div className="wrap split">
          <h2 className="hang hang-gold">{b.statement.title}</h2>
          <p className="epigraph">{plain(b.statement.body_html)}</p>
        </div>
      </section>

      <section className="band" id="cv">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Curriculum vitae</h2><Link className="link-arrow" href="/contact">Request the full CV</Link></div>
          <div className="grid2">
            {sections.map(([key, label]) => {
              const rows = cv.filter((c) => c.section === key);
              if (!rows.length) return null;
              return (
                <div key={key}>
                  <h3>{label}</h3>
                  <table className="cv-table"><tbody>{rows.map((r, i) => (
                    <tr key={i}><td>{r.year}</td><td><b style={{ fontWeight: 500 }}>{r.title}</b>{r.place && <><br /><span className="muted">{r.place}</span></>}{r.detail && <><br /><span className="small muted">{r.detail}</span></>}</td></tr>
                  ))}</tbody></table>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="band parchment">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Research profile</h2><Link className="link-arrow" href="/laboratory">Laboratory archive</Link></div>
          <div className="grid3">{research.slice(0, 3).map((r) => <div key={r.slug} className="card"><h3><Link href={`/laboratory/${r.slug}`}>{r.title}</Link></h3><p className="muted">{r.abstract}</p></div>)}</div>
        </div>
      </section>

      <section className="band">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Selected works</h2><Link className="link-arrow" href="/gallery">Full archive</Link></div>
          <div className="grid4">{works.slice(0, 8).map((a) => <WorkCard key={a.slug} a={a} ratio="1 / 1" sizes="(max-width: 600px) 100vw, 25vw" />)}</div>
        </div>
      </section>
    </>
  );
}
