"use client";
import Image from "next/image";
import Link from "next/link";
import { useState } from "react";
import { useCart, type CartItem } from "./Cart";

export default function ArtworkView({ images, title }: { images: { url: string; alt: string; caption?: string }[]; title: string }) {
  const [i, setI] = useState(0);
  const [zoom, setZoom] = useState(false);
  const cur = images[i];
  if (!cur) return null;
  return (
    <div>
      <button onClick={() => setZoom(true)} aria-label="View full screen" style={{ display: "block", width: "100%", padding: 0, border: 0, background: "#e9e4d8", cursor: "zoom-in" }}>
        <Image src={cur.url} alt={cur.alt || title} width={1600} height={1200} sizes="(max-width: 860px) 100vw, 58vw" quality={90} priority style={{ width: "100%", height: "auto", display: "block" }} />
      </button>
      {cur.caption && <p className="small muted" style={{ marginTop: 8 }}>{cur.caption}</p>}
      {images.length > 1 && (
        <div className="thumbs">{images.map((im, k) => (
          <button key={im.url} aria-current={k === i} onClick={() => setI(k)} aria-label={`View image ${k + 1}`}><Image src={im.url} alt="" width={76} height={76} /></button>
        ))}</div>
      )}
      {zoom && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={title} onClick={() => setZoom(false)}>
          <button className="x" aria-label="Close">×</button>
          <div className="lb-img"><Image src={cur.url} alt={cur.alt || title} fill sizes="100vw" quality={92} /></div>
        </div>
      )}
    </div>
  );
}

export function BuyButton({ art, buyable }: { art: CartItem; buyable: boolean }) {
  const { items, add } = useCart();
  if (!buyable) return <a className="btn" href="#enquire">Enquire about this work</a>;
  const inCart = items.some((x) => x.slug === art.slug);
  return (
    <div className="row">
      {inCart ? <Link className="btn" href="/cart">In your cart · Checkout</Link> : <button className="btn" onClick={() => add(art)}>Add to cart</button>}
      <a className="btn line" href="#enquire">Ask a question</a>
    </div>
  );
}
