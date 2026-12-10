import Link from "next/link";
import { Folio, PageHead } from "@/components/ui";
import { getPublications } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Library", description: "Papers, essays, catalogues and research documents published by CRDC." };

export default async function Library() {
  const pubs = await getPublications();
  const kinds = Array.from(new Set(pubs.map((p) => p.kind || "Document")));
  return (
    <>
      <PageHead title="Library" lede="Papers, essays, exhibition catalogues and research documents published by CRDC, free to read and cite." crumbs={[["CRDC", "/"], ["Laboratory", "/laboratory"]]} />
      <section className="band flush-top">
        <div className="wrap">
          {pubs.length === 0 ? (
            <Folio n={1} label="Shelves">
              <p className="lede">The first documents are being prepared. Until then, the research archive publishes laboratory notes as the work develops.</p>
              <div className="row"><Link className="btn" href="/laboratory">Research archive</Link><Link className="btn line" href="/laboratory/encyclopedia">Material encyclopedia</Link></div>
            </Folio>
          ) : kinds.map((k, i) => (
            <div key={k} style={{ marginBottom: 56 }}>
              <Folio n={i + 1} label={k}>
                <ul className="register">
                  {pubs.filter((p) => (p.kind || "Document") === k).map((p) => (
                    <li key={p.id || p.title}>
                      <div><h3>{p.title}</h3>{p.year && <p className="meta">{p.year}</p>}</div>
                      <p className="muted" style={{ margin: 0 }}>{p.summary}</p>
                      <div>{p.file_url ? <a className="link-arrow" href={p.file_url} target="_blank" rel="noopener">Read</a> : <span className="small muted">Forthcoming</span>}</div>
                    </li>
                  ))}
                </ul>
              </Folio>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
