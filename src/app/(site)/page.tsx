import Image from "next/image";
import Link from "next/link";
import { Rule, Wordmark } from "@/components/Brand";
import { EvidenceBadge, Plate, WorkCard } from "@/components/ui";
import { getArtworks, getBlocks, getCategories, getGallery, getPosts, getResearch, getSettings, pairs } from "@/lib/data";
import { Html } from "@/components/ui";
import { inr, longDate } from "@/lib/format";

export const revalidate = 300;

export default async function Home() {
  const [works, cats, research, posts, gallery, b, about, settings] = await Promise.all([getArtworks(), getCategories(), getResearch(), getPosts(), getGallery(), getBlocks("home"), getBlocks("about"), getSettings()]);
  const epigraphs = settings.epigraphs;
  const featured = works.filter((w) => w.featured).slice(0, 4);
  const column = works.find((w) => w.slug === "marble-column");

  return (
    <>
      {/* 1. Opening: entering the archive */}
      <section className="hero on-dark" aria-label="CRDC">
        <div className="hero-img"><Image src="/media/studio/detail-relief-horizon.webp" alt="Close view of an etched and stained marble relief by Souvik Saha" fill priority sizes="100vw" quality={85} /></div>
        <div className="wrap hero-in">
          <Wordmark className="mark reveal" />
          <h1 className="reveal d2">{b.hero.title}</h1>
          <p className="epigraph reveal d3">“{epigraphs[0]}”</p>
          <div className="row reveal d3">
            <Link className="btn" href="/about">Enter the institution</Link>
            <Link className="btn line" href="/consultancy">Book a consultation</Link>
          </div>
        </div>
      </section>

      {/* 2. Introduction */}
      <section className="band">
        <div className="wrap split">
          <div>
            <Rule className="rule" />
            <h2 className="hang">{b.intro.title}</h2>
          </div>
          <div>
            <Html html={b.intro.body_html} className="prose intro-text" />
            <Link className="link-arrow" href="/about">The origin of CRDC</Link>
          </div>
        </div>
      </section>

      {/* 3. Philosophy */}
      <section className="band on-dark">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang hang-gold">Our philosophy</h2><p>{epigraphs[1]}</p></div>
          <div className="dualities">
            {pairs(about.philosophy.body_html).map(([t, d]) => <div key={t}><h3>{t}</h3><p className="muted" style={{ margin: 0 }}>{d}</p></div>)}
          </div>
        </div>
      </section>

      {/* 4. Featured artwork: an asymmetric hang */}
      <section className="band">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">From the collection</h2><Link className="link-arrow" href="/gallery">Enter the gallery</Link></div>
          <div className="hang-grid">
            {featured.map((a, i) => <WorkCard key={a.slug} a={a} price ratio={["10 / 7", "12 / 11", "16 / 9", "3 / 2"][i]} sizes="(max-width: 860px) 100vw, 55vw" />)}
          </div>
        </div>
      </section>

      {/* 5. Laboratory */}
      <section className="band parchment">
        <div className="wrap split">
          <div>
            {column && <Plate src={column.images[0].url} alt={column.images[0].alt} ratio="3 / 5" sizes="(max-width: 860px) 100vw, 40vw" />}
          </div>
          <div>
            <Rule className="rule" />
            <h2 className="hang">The material laboratory</h2>
            <p className="lede">The visible colour of an object is not the same as the experience of light within its material. The laboratory tests ideas like this one in marble, pigment and dye, and publishes its notes as it goes.</p>
            <p className="small muted">Every note is labelled: a hypothesis, a preliminary observation or a verified finding.</p>
            <div className="stack" style={{ marginTop: 28 }}>
              {research.slice(0, 4).map((r) => (
                <article key={r.slug} className="card">
                  <div className="between" style={{ alignItems: "start" }}><h3><Link href={`/laboratory/${r.slug}`}>{r.title}</Link></h3><EvidenceBadge e={r.evidence} /></div>
                  <p className="muted" style={{ margin: 0 }}>{r.abstract}</p>
                </article>
              ))}
            </div>
            <div className="row" style={{ marginTop: 28 }}><Link className="btn" href="/laboratory">Research archive</Link><Link className="btn line" href="/materials">Request a custom material</Link></div>
          </div>
        </div>
      </section>

      {/* 6. Consultancy */}
      <section className="band">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Consultancy</h2><p>One-to-one sessions online or at the studio, booked and paid for here, with written notes afterwards.</p></div>
          <div>
            {cats.map((c) => {
              const from = Math.min(...c.services.map((s) => s.price_inr));
              return (
                <div className="service-row" key={c.slug}>
                  <h3><Link href={`/consultancy#${c.slug}`} style={{ textDecoration: "none" }}>{c.name}</Link></h3>
                  <div><p className="muted" style={{ margin: 0 }}>{c.intro}</p><ul className="topics">{c.services.flatMap((s) => s.topics).slice(0, 5).map((t) => <li key={t}>{t}</li>)}</ul></div>
                  <div className="price">{Number.isFinite(from) ? <>from {inr(from)}</> : "On request"}</div>
                </div>
              );
            })}
          </div>
          <div className="row" style={{ marginTop: 32 }}><Link className="btn" href="/consultancy">See all sessions and book</Link></div>
        </div>
      </section>

      {/* 7. Journal */}
      <section className="band ivory">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Journal</h2><Link className="link-arrow" href="/journal">The institutional diary</Link></div>
          <div className="grid3">
            {posts.slice(0, 3).map((p) => (
              <Link key={p.slug} href={`/journal/${p.slug}`} className="post-card">
                {p.cover_url && <Plate src={p.cover_url} alt="" ratio="4 / 3" sizes="(max-width: 860px) 100vw, 33vw" />}
                <span className="meta-line">{p.category} · {longDate(p.publish_at)}</span>
                <h3>{p.title}</h3>
                <p className="muted" style={{ margin: 0 }}>{p.excerpt}</p>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* 8. Commission, materials, collaboration */}
      <section className="band on-dark">
        <div className="wrap grid3">
          <div className="card"><h3>Commission a work</h3><p className="muted">Portraits, paintings, sculpture, marble and site-specific installations, each quoted individually.</p><Link className="link-arrow" href="/commission">Begin a commission</Link></div>
          <div className="card"><h3>Custom materials</h3><p className="muted">Natural pigments, dyes, marble colourants and surface preparations developed for your work.</p><Link className="link-arrow" href="/materials">Request a material</Link></div>
          <div className="card"><h3>Collaborate</h3><p className="muted">Joint research, exhibitions, residencies and programmes with artists, schools, museums and scientists.</p><Link className="link-arrow" href="/collaborate">Propose a collaboration</Link></div>
        </div>
      </section>

      {/* 9. Gallery strip */}
      <section className="band tight">
        <div className="wrap">
          <div className="sec-head"><h2 className="hang">Archive</h2><Link className="link-arrow" href="/gallery">All works and process</Link></div>
          <div className="strip">
            {gallery.slice(4, 14).map((g, i) => (
              <Link key={g.media_url + i} href={g.href || "/gallery"} style={{ textDecoration: "none" }}>
                <Plate src={g.media_url} alt={g.title} ratio="4 / 5" sizes="(max-width: 860px) 72vw, 28vw" />
                <div className="walllabel"><b>{g.title}</b>{g.medium || g.caption}</div>
              </Link>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
