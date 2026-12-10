import Image from "next/image";
import Link from "next/link";
import { Wordmark } from "@/components/Brand";
import { EvidenceBadge, Folio, Html, Plate, SecHead, WorkCard } from "@/components/ui";
import { getArtworks, getBlocks, getCategories, getPosts, getResearch, getSettings, pairs } from "@/lib/data";
import { inr, longDate } from "@/lib/format";

export const revalidate = 300;

/** The departments of the institution, shown as the table of contents of a manuscript. */
const INDEX = [
  { href: "/about", title: "The institution", note: "Origin, mission and the memory it was founded in.", img: "/media/studio/owl-seal-sm.webp" },
  { href: "/gallery", title: "Gallery", note: "Paintings, marble, drawings, experiments and process.", img: "/media/works/strata-of-becoming-sm.webp" },
  { href: "/laboratory", title: "Laboratory", note: "Research into pigment, dye, stone and perception, with evidence labelled.", img: "/media/studio/detail-hollows-sm.webp" },
  { href: "/consultancy", title: "Consultancy", note: "One-to-one sessions, booked and paid for online.", img: "/media/studio/detail-diagonal-sm.webp" },
  { href: "/collection", title: "Acquire and commission", note: "Original works, and commissions quoted individually.", img: "/media/works/marble-ornament-sm.webp" },
  { href: "/materials", title: "Custom materials", note: "Pigments, dyes and surfaces developed for your work.", img: "/media/studio/detail-pillar-sm.webp" },
  { href: "/education", title: "Education", note: "Workshops, courses and discussions.", img: "/media/works/drawing-frieze-sm.webp" },
  { href: "/journal", title: "Journal", note: "The institutional diary: essays, notes, events.", img: "/media/studio/detail-panorama-sm.webp" },
];

export default async function Home() {
  const [works, cats, research, posts, b, about, settings] = await Promise.all([getArtworks(), getCategories(), getResearch(), getPosts(), getBlocks("home"), getBlocks("about"), getSettings()]);
  const ep = settings.epigraphs;
  const featured = works.filter((w) => w.featured).slice(0, 4);
  const column = works.find((w) => w.slug === "marble-column") || works[0];

  return (
    <>
      {/* Opening: the wordmark surfaces, its headline bar is drawn, the image settles */}
      <section className="opening" aria-label="CRDC">
        <div className="opening-img"><Image src="/media/studio/detail-relief-horizon.webp" alt="Close view of an etched and stained marble relief by Souvik Saha" fill priority sizes="100vw" quality={85} /></div>
        <div className="wrap opening-in">
          <Wordmark className="mark" />
          <span className="bar" aria-hidden="true" />
          <h1>{b.hero?.title}</h1>
          <p className="epigraph">“{ep[0]}”</p>
          <div className="row">
            <Link className="btn" href="/about">Enter the institution</Link>
            <Link className="btn line" href="/consultancy">Book a consultation</Link>
          </div>
          <div className="opening-foot small"><span>Founded by Souvik Saha · {settings.location}</span><span>In memory of Subhas Saha</span></div>
        </div>
      </section>

      {/* I. Index */}
      <section className="band">
        <div className="wrap">
          <Folio n={1} label="Index">
            <SecHead title="The institution, in eight parts">Each part of CRDC is a room you can enter. Start anywhere.</SecHead>
            <ol className="index">
              {INDEX.map((d, i) => (
                <li key={d.href}>
                  <Link href={d.href}>
                    <span className="numeral">{String(i + 1).padStart(2, "0")}</span>
                    <h3>{d.title}</h3>
                    <p>{d.note}</p>
                    <span className="thumb"><Image src={d.img} alt="" fill sizes="120px" /></span>
                  </Link>
                </li>
              ))}
            </ol>
          </Folio>
        </div>
      </section>

      {/* II. Origin */}
      <section className="band marble">
        <div className="wrap">
          <Folio n={2} label="Origin">
            <div className="split">
              <h2 className="hang">{b.intro?.title}</h2>
              <div>
                <Html html={b.intro?.body_html || ""} />
                <Link className="link-arrow" href="/about">The origin of CRDC</Link>
              </div>
            </div>
          </Folio>
        </div>
      </section>

      {/* III. Philosophy */}
      <section className="band on-dark">
        <div className="wrap">
          <Folio n={3} label="Philosophy">
            <SecHead title="Our philosophy" gold>{ep[1]}</SecHead>
            <div className="dualities">
              {pairs(about.philosophy?.body_html).map(([t, d], i) => (
                <div key={t}><span className="numeral">{i + 1}</span><div><h3>{t}</h3><p className="muted">{d}</p></div></div>
              ))}
            </div>
          </Folio>
        </div>
      </section>

      {/* IV. Collection */}
      <section className="band">
        <div className="wrap">
          <Folio n={4} label="Collection">
            <SecHead title="From the collection"><Link className="link-arrow" href="/gallery">Enter the gallery</Link></SecHead>
            <div className="hang-grid">
              {featured.map((a, i) => <WorkCard key={a.slug} a={a} price no={i + 1} ratio={["10 / 7", "12 / 11", "16 / 9", "3 / 2"][i]} sizes="(max-width: 900px) 100vw, 55vw" />)}
            </div>
          </Folio>
        </div>
      </section>

      {/* V. Laboratory */}
      <section className="band parchment">
        <div className="wrap">
          <Folio n={5} label="Laboratory">
            <div className="split">
              <div>{column && <Plate src={column.images[0]?.url} alt={column.images[0]?.alt || column.title} ratio="3 / 4" sizes="(max-width: 900px) 100vw, 35vw" />}</div>
              <div>
                <h2 className="hang">The material laboratory</h2>
                <p className="lede">The visible colour of an object is not the same as the experience of light within its material. The laboratory tests ideas like this in marble, pigment and dye, and publishes its notes as it goes.</p>
                <p className="small muted">Every note carries its standing: a hypothesis, a preliminary observation or a verified finding.</p>
                <div className="stack" style={{ marginTop: 28 }}>
                  {research.slice(0, 3).map((r) => (
                    <article key={r.slug} className="card">
                      <EvidenceBadge e={r.evidence} />
                      <h3 style={{ marginTop: 12 }}><Link href={`/laboratory/${r.slug}`}>{r.title}</Link></h3>
                      <p className="muted" style={{ margin: 0 }}>{r.abstract}</p>
                    </article>
                  ))}
                </div>
                <div className="row" style={{ marginTop: 28 }}><Link className="btn" href="/laboratory">Research archive</Link><Link className="btn line" href="/materials">Request a custom material</Link></div>
              </div>
            </div>
          </Folio>
        </div>
      </section>

      {/* VI. Consultancy */}
      <section className="band">
        <div className="wrap">
          <Folio n={6} label="Consultancy">
            <SecHead title="Consultancy">One-to-one sessions online or at the studio, booked and paid for here, with written notes afterwards.</SecHead>
            <ul className="register">
              {cats.map((c) => {
                const prices = c.services.filter((s) => !s.requires_quote).map((s) => s.price_inr);
                const from = prices.length ? Math.min(...prices) : NaN;
                return (
                  <li key={c.slug}>
                    <h3><Link href={`/consultancy#${c.slug}`} style={{ textDecoration: "none" }}>{c.name}</Link></h3>
                    <div><p className="muted" style={{ margin: 0 }}>{c.intro}</p><ul className="topics">{c.services.flatMap((s) => s.topics).slice(0, 4).map((t) => <li key={t}>{t}</li>)}</ul></div>
                    <div className="price">{Number.isFinite(from) ? <>from {inr(from)}</> : "On request"}</div>
                  </li>
                );
              })}
            </ul>
            <div className="row" style={{ marginTop: 32 }}><Link className="btn" href="/consultancy">See all sessions and book</Link></div>
          </Folio>
        </div>
      </section>

      {/* VII. Journal */}
      {posts.length > 0 && (
        <section className="band marble">
          <div className="wrap">
            <Folio n={7} label="Journal">
              <SecHead title="Journal"><Link className="link-arrow" href="/journal">The institutional diary</Link></SecHead>
              <div className="grid3">
                {posts.slice(0, 3).map((p) => (
                  <Link key={p.slug} href={`/journal/${p.slug}`} className="post-card">
                    {p.cover_url && <Plate src={p.cover_url} alt="" ratio="4 / 3" sizes="(max-width: 900px) 100vw, 30vw" />}
                    <span className="meta-line">{p.category} · {longDate(p.publish_at)}</span>
                    <h3>{p.title}</h3>
                    <p className="muted" style={{ margin: 0 }}>{p.excerpt}</p>
                  </Link>
                ))}
              </div>
            </Folio>
          </div>
        </section>
      )}

      {/* VIII. Work with CRDC */}
      <section className="band">
        <div className="wrap">
          <Folio n={8} label="Work with us">
            <div className="grid3">
              <div className="card"><h3>Commission a work</h3><p className="muted">Portraits, paintings, sculpture, marble and site-specific installations. Each is quoted individually and approved before any payment.</p><Link className="link-arrow" href="/commission">Begin a commission</Link></div>
              <div className="card"><h3>Collaborate</h3><p className="muted">Joint research, exhibitions, residencies and programmes with artists, schools, museums and scientists.</p><Link className="link-arrow" href="/collaborate">Propose a collaboration</Link></div>
              <div className="card"><h3>Learn</h3><p className="muted">Workshops in drawing, pigment, dye and marble, and membership for students, researchers and professionals.</p><Link className="link-arrow" href="/education">See programmes</Link></div>
            </div>
          </Folio>
        </div>
      </section>

      {/* Closing epigraph */}
      <section className="band on-dark">
        <div className="wrap">
          <Folio n={9} label="Colophon">
            <p className="epigraph">“{ep[2] || ep[0]}”</p>
            <p className="muted small">CRDC · founded by Souvik Saha in memory of his father, Subhas Saha.</p>
          </Folio>
        </div>
      </section>
    </>
  );
}
