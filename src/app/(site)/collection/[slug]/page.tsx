import { notFound } from "next/navigation";
import ArtworkView, { BuyButton } from "@/components/ArtworkView";
import EnquiryForm from "@/components/EnquiryForm";
import { Html, PageHead, WorkCard, priceText } from "@/components/ui";
import { getArtwork, getArtworks } from "@/lib/data";
import { hasPayments } from "@/lib/env";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArtwork((await params).slug);
  return a ? { title: `${a.title}, ${a.year ?? ""}`, description: `${a.title} by ${a.artist}. ${a.medium}${a.dimensions ? ", " + a.dimensions : ""}.`, openGraph: { images: [a.images[0]?.url] } } : {};
}

export default async function ArtworkPage({ params }: { params: Promise<{ slug: string }> }) {
  const a = await getArtwork((await params).slug);
  if (!a) notFound();
  const others = (await getArtworks()).filter((x) => x.slug !== a.slug && x.series === a.series).slice(0, 3);
  const buyable = a.price_mode === "show" && !!a.price_inr && a.status === "available" && a.in_shop;
  const facts: [string, string | null | undefined][] = [
    ["Artist", a.artist], ["Year", a.year ? String(a.year) : ""], ["Series", a.series], ["Medium", a.medium], ["Materials", a.materials],
    ["Dimensions", a.dimensions], ["Edition", a.edition || (a.category === "print" || a.category === "edition" ? "" : "Unique work")],
    ["Availability", priceText(a)], ["Certificate", a.certificate ? "Signed certificate of authenticity" : ""], ["Shipping", a.shipping_note],
  ];
  return (
    <>
      <PageHead title={a.title} crumbs={[["Collection", "/collection"], [a.series || "Works", "/collection"]]} />
      <section className="band tight" style={{ paddingTop: 0 }}>
        <div className="wrap split" style={{ gridTemplateColumns: "minmax(0,7fr) minmax(0,5fr)" }}>
          <ArtworkView images={a.images} title={a.title} />
          <div>
            <dl className="facts">{facts.filter(([, v]) => v).map(([k, v]) => <div key={k} style={{ display: "contents" }}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
            <div style={{ marginTop: 28 }}>
              <BuyButton art={{ slug: a.slug, title: a.title, price_inr: a.price_inr ?? 0, image: a.images[0]?.url }} buyable={buyable && hasPayments()} />
            </div>
            <div style={{ marginTop: 32 }}><Html html={a.description_html} /></div>
            {a.concept_html && <><h3>Concept</h3><Html html={a.concept_html} /></>}
          </div>
        </div>
      </section>
      {a.status !== "sold" && (
        <section className="band marble" id="enquire">
          <div className="wrap split">
            <div><h2 className="hang">Enquire about this work</h2><p className="muted">Price, framing, shipping to your country and viewing arrangements. You&apos;ll hear back within three working days.</p></div>
            <EnquiryForm kind="artwork" subject={`Artwork: ${a.title}`} fields={[{ name: "artwork", label: "Artwork", type: "hidden", value: a.title }, { name: "delivery_country", label: "Delivery country", type: "text" }]} messageLabel="Your question" />
          </div>
        </section>
      )}
      {others.length > 0 && (
        <section className="band"><div className="wrap"><h2 className="hang">Also from {a.series}</h2><div className="grid3" style={{ marginTop: 32 }}>{others.map((o) => <WorkCard key={o.slug} a={o} price />)}</div></div></section>
      )}
    </>
  );
}
