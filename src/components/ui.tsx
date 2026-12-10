import Image from "next/image";
import Link from "next/link";
import type { Artwork, Evidence } from "@/lib/data";
import { inr } from "@/lib/format";
import { Rule } from "./Brand";
import { cleanHtml } from "@/lib/sanitize";

export function Plate({ src, alt, ratio, contain, dark, sizes = "(max-width: 860px) 100vw, 50vw", priority }: { src: string; alt: string; ratio?: string; contain?: boolean; dark?: boolean; sizes?: string; priority?: boolean }) {
  return (
    <div className={`plate ${contain ? "contain" : ""} ${dark ? "dark" : ""}`} style={{ aspectRatio: ratio }}>
      <Image src={src} alt={alt} fill sizes={sizes} quality={88} priority={priority} />
    </div>
  );
}

export function priceText(a: Pick<Artwork, "price_mode" | "price_inr" | "status">) {
  if (a.status === "sold") return "In a private collection";
  if (a.status === "not_for_sale") return "Not for sale";
  if (a.status === "reserved") return "Reserved";
  if (a.price_mode === "show" && a.price_inr) return inr(a.price_inr);
  if (a.price_mode === "on_request") return "Price on request";
  return "";
}

export function WallLabel({ a, price = false }: { a: Artwork; price?: boolean }) {
  const pt = price ? priceText(a) : "";
  return (
    <div className="walllabel">
      <b>{a.title}</b>
      {a.artist}{a.year ? `, ${a.year}` : ""}<br />
      {a.medium}{a.dimensions ? ` · ${a.dimensions}` : ""}
      {pt && <div className="price">{pt}</div>}
    </div>
  );
}

export function WorkCard({ a, price = false, ratio = "4 / 5", sizes }: { a: Artwork; price?: boolean; ratio?: string; sizes?: string }) {
  return (
    <Link className="work-card" href={`/collection/${a.slug}`}>
      <Plate src={a.images[0]?.url} alt={a.images[0]?.alt || a.title} ratio={ratio} sizes={sizes} />
      <WallLabel a={a} price={price} />
    </Link>
  );
}

const evLabel: Record<Evidence, string> = { hypothesis: "Hypothesis", preliminary: "Preliminary observation", verified: "Verified finding" };
export function EvidenceBadge({ e }: { e: Evidence }) {
  return <span className={`badge ev-${e}`} title={evLabel[e]}>{evLabel[e]}</span>;
}

export function PageHead({ title, lede, crumbs, dark, children }: { title: string; lede?: string; crumbs?: [string, string][]; dark?: boolean; children?: React.ReactNode }) {
  return (
    <section className={`page-head ${dark ? "on-dark" : ""}`}>
      <div className="wrap">
        {crumbs && <nav className="crumbs" aria-label="Breadcrumb">{crumbs.map(([l, h], i) => <span key={i}>{i > 0 && " / "}<Link href={h}>{l}</Link></span>)}</nav>}
        <Rule className="rule" />
        <h1 className="hang">{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

export function Html({ html, className = "prose" }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}
