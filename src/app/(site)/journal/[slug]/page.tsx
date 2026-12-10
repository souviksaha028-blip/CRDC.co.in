import Link from "next/link";
import { notFound } from "next/navigation";
import { Html, Plate } from "@/components/ui";
import { Rule } from "@/components/Brand";
import { getPost, getPosts } from "@/lib/data";
import { longDate } from "@/lib/format";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const p = await getPost((await params).slug);
  return p ? { title: p.title, description: p.excerpt, openGraph: { type: "article", images: p.cover_url ? [p.cover_url] : [] } } : {};
}

export default async function Entry({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const p = await getPost(slug);
  if (!p) notFound();
  const all = await getPosts();
  const i = all.findIndex((x) => x.slug === slug);
  const newer = all[i - 1], older = all[i + 1];
  return (
    <article>
      <header className="page-head"><div className="wrap" style={{ maxWidth: 880 }}>
        <nav className="crumbs"><Link href="/journal">Journal</Link> / <Link href={`/journal?c=${encodeURIComponent(p.category)}`}>{p.category}</Link></nav>
        <Rule className="rule" />
        <h1 className="hang">{p.title}</h1>
        <p className="meta-line">{longDate(p.publish_at)}{p.tags.length ? " · " : ""}{p.tags.map((t) => <Link key={t} href={`/journal?t=${encodeURIComponent(t)}`} style={{ marginRight: 8 }}>#{t}</Link>)}</p>
      </div></header>
      {p.cover_url && <div className="wrap" style={{ maxWidth: 1100 }}><Plate src={p.cover_url} alt="" ratio="16 / 9" sizes="1100px" priority /></div>}
      <div className="wrap band tight" style={{ maxWidth: 880 }}>
        <Html html={p.body_html} />
        <nav className="between" style={{ marginTop: 56, borderTop: "1px solid var(--line)", paddingTop: 20 }}>
          {older ? <Link href={`/journal/${older.slug}`}>← {older.title}</Link> : <span />}
          {newer ? <Link href={`/journal/${newer.slug}`}>{newer.title} →</Link> : <span />}
        </nav>
      </div>
    </article>
  );
}
