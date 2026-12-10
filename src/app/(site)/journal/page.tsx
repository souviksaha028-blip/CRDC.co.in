import Link from "next/link";
import { PageHead, Plate } from "@/components/ui";
import { getPosts } from "@/lib/data";
import { longDate } from "@/lib/format";

export const revalidate = 120;
export const metadata = { title: "Journal", description: "The CRDC journal: daily observations, research notes, studio developments, travel, memories and announcements." };

export default async function Journal({ searchParams }: { searchParams: Promise<{ c?: string; t?: string }> }) {
  const { c, t } = await searchParams;
  const all = await getPosts();
  const cats = Array.from(new Set(all.map((p) => p.category)));
  const list = all.filter((p) => (!c || p.category === c) && (!t || p.tags.includes(t)));
  const [lead, ...rest] = list;
  return (
    <>
      <PageHead title="Journal" lede="Notebook, laboratory record and institutional diary: written as the work happens, kept as the archive of CRDC.">
        <nav className="chips" style={{ marginTop: 24 }} aria-label="Categories">
          <Link className="chip" aria-pressed={!c && !t} href="/journal" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>All entries</Link>
          {cats.map((x) => <Link key={x} className="chip" aria-pressed={c === x} href={`/journal?c=${encodeURIComponent(x)}`} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>{x}</Link>)}
          {t && <span className="chip" aria-pressed="true" style={{ display: "inline-flex", alignItems: "center" }}>#{t}</span>}
        </nav>
      </PageHead>
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap">
          {lead && (
            <Link href={`/journal/${lead.slug}`} className="grid2" style={{ textDecoration: "none", color: "inherit", alignItems: "center", marginBottom: 64 }}>
              {lead.cover_url && <Plate src={lead.cover_url} alt="" ratio="4 / 3" />}
              <div><p className="meta-line">{lead.category} · {longDate(lead.publish_at)}</p><h2>{lead.title}</h2><p className="lede">{lead.excerpt}</p></div>
            </Link>
          )}
          <div className="grid3">{rest.map((p) => (
            <Link key={p.slug} href={`/journal/${p.slug}`} className="post-card">
              {p.cover_url && <Plate src={p.cover_url} alt="" ratio="4 / 3" sizes="(max-width: 860px) 100vw, 33vw" />}
              <span className="meta-line">{p.category} · {longDate(p.publish_at)}</span><h3>{p.title}</h3><p className="muted" style={{ margin: 0 }}>{p.excerpt}</p>
            </Link>
          ))}</div>
          {!list.length && <p className="muted">No entries here yet.</p>}
        </div>
      </section>
    </>
  );
}
