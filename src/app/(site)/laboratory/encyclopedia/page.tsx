import { EvidenceBadge, PageHead } from "@/components/ui";
import { getEncyclopedia } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Material encyclopedia", description: "Pigments, dyes, stones and supports used and studied at CRDC: origins, properties and safety." };

export default async function Encyclopedia() {
  const items = await getEncyclopedia();
  return (
    <>
      <PageHead title="Material encyclopedia" lede="A growing reference of the materials used and studied at CRDC. General properties are summarised from common knowledge; CRDC's own test results are linked from the research archive." crumbs={[["Laboratory", "/laboratory"]]} />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap grid3">
          {items.map((m) => (
            <article key={m.slug} id={m.slug} className="card">
              <p className="label" style={{ margin: 0 }}>{m.family}</p>
              <h3>{m.name}</h3>
              <p className="small muted">{m.origin}</p>
              <p>{m.properties}</p>
              {m.safety && <p className="small"><b style={{ fontWeight: 500 }}>Safety: </b>{m.safety}</p>}
              {"evidence" in m && m.evidence ? <EvidenceBadge e={m.evidence as "preliminary"} /> : null}
            </article>
          ))}
        </div>
      </section>
    </>
  );
}
