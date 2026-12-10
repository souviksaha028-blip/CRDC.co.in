import { Html, PageHead, Plate } from "@/components/ui";
import { getConcepts } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Concepts", description: "Perception, disappearance, light and shadow, absorption and reflection, decay and material memory: the thinking behind CRDC." };

export default async function Concepts() {
  const concepts = await getConcepts();
  return (
    <>
      <PageHead title="Concepts" lede="The ideas behind the work. Some are philosophical propositions, some guide experiments in the laboratory. None are offered as settled facts." dark />
      {concepts.map((c, i) => (
        <section key={c.slug} id={c.slug} className={`band ${i % 2 ? "marble" : ""}`}>
          <div className="wrap split" style={{ gridTemplateColumns: i % 2 ? "minmax(0,7fr) minmax(0,5fr)" : undefined }}>
            <div style={{ order: i % 2 ? 2 : 0 }}>{c.image_url && <Plate src={c.image_url} alt="" ratio="4 / 5" sizes="(max-width: 860px) 100vw, 40vw" />}</div>
            <div>
              <h2 className="hang">{c.title}</h2>
              <p className="epigraph" style={{ marginBottom: 24 }}>“{c.epigraph}”</p>
              <Html html={c.body_html} />
            </div>
          </div>
        </section>
      ))}
    </>
  );
}
