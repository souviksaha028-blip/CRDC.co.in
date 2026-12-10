import Link from "next/link";
import { PageHead, WorkCard } from "@/components/ui";
import { getArtworks } from "@/lib/data";

export const revalidate = 120;
export const metadata = { title: "Acquire artwork", description: "Original marble reliefs, paintings, sculpture and experimental works by Souvik Saha, available directly from CRDC." };

const CATS: [string, string][] = [["painting", "Paintings"], ["drawing", "Drawings"], ["sculpture", "Sculpture"], ["marble", "Marble works"], ["edition", "Limited editions"], ["print", "Prints"], ["experimental", "Experimental works"], ["research", "Research-based works"]];

export default async function Collection({ searchParams }: { searchParams: Promise<{ c?: string }> }) {
  const { c } = await searchParams;
  const all = (await getArtworks()).filter((a) => a.in_shop);
  const present = CATS.filter(([k]) => all.some((a) => a.category === k));
  const list = c ? all.filter((a) => a.category === c) : all;
  return (
    <>
      <PageHead title="Acquire artwork" lede="Original works sold directly by the artist, each with a signed certificate of authenticity. Works marked price on request are priced individually; send an enquiry and you'll receive full details.">
        <nav className="chips" aria-label="Categories" style={{ marginTop: 28 }}>
          <Link className="chip" aria-pressed={!c} href="/collection" style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>All works</Link>
          {present.map(([k, l]) => <Link key={k} className="chip" aria-pressed={c === k} href={`/collection?c=${k}`} style={{ display: "inline-flex", alignItems: "center", textDecoration: "none" }}>{l}</Link>)}
        </nav>
      </PageHead>
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap">
          <div className="grid3">{list.map((a) => <WorkCard key={a.slug} a={a} price ratio="4 / 5" sizes="(max-width: 860px) 100vw, 33vw" />)}</div>
          {!list.length && <p className="muted">No works in this category at the moment.</p>}
        </div>
      </section>
    </>
  );
}
