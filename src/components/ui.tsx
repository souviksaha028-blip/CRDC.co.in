import Image from "next/image";
import Link from "next/link";
import type { Artwork, Evidence } from "@/lib/data";
import { inr } from "@/lib/format";
import { cleanHtml } from "@/lib/sanitize";

export function Plate({ src, alt, ratio, contain, dark, sizes = "(max-width: 900px) 100vw, 50vw", priority, no }: { src: string; alt: string; ratio?: string; contain?: boolean; dark?: boolean; sizes?: string; priority?: boolean; no?: string | number }) {
  if (!src) return <div className="plate" style={{ aspectRatio: ratio }} aria-hidden="true" />;
  return (
    <div className={`plate ${contain ? "contain" : ""} ${dark ? "dark" : ""}`} style={{ aspectRatio: ratio }}>
      {no !== undefined && <span className="plate-no">Pl. {no}</span>}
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

export function WorkCard({ a, price = false, ratio = "4 / 5", sizes, no }: { a: Artwork; price?: boolean; ratio?: string; sizes?: string; no?: string | number }) {
  return (
    <Link className="work-card" href={`/collection/${a.slug}`}>
      <Plate src={a.images[0]?.url} alt={a.images[0]?.alt || a.title} ratio={ratio} sizes={sizes} no={no} />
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
        <h1 className="hang">{title}</h1>
        {lede && <p className="lede">{lede}</p>}
        {children}
      </div>
    </section>
  );
}

const ROMAN = ["", "I", "II", "III", "IV", "V", "VI", "VII", "VIII", "IX", "X", "XI", "XII", "XIII", "XIV", "XV"];
export const roman = (n: number) => ROMAN[n] || String(n);

/** A folio: the section numeral and its small-caps label sit in the margin column, the content beside them. */
export function Folio({ n, label, children, className = "" }: { n: number; label: string; children: React.ReactNode; className?: string }) {
  return (
    <div className={`folio ${className}`}>
      <div className="folio-mark" aria-hidden="true"><span className="numeral">{roman(n)}</span><span className="caps">{label}</span></div>
      <div>{children}</div>
    </div>
  );
}

/** Section heading row: a hanging heading, with an optional note or link on the right. */
export function SecHead({ title, children, gold }: { title: string; children?: React.ReactNode; gold?: boolean }) {
  return (
    <div className="sec-head">
      <h2 className={`hang ${gold ? "hang-gold" : ""}`}>{title}</h2>
      {typeof children === "string" ? <p className="sec-note">{children}</p> : children}
    </div>
  );
}

export function Html({ html, className = "prose" }: { html: string; className?: string }) {
  return <div className={className} dangerouslySetInnerHTML={{ __html: cleanHtml(html) }} />;
}
