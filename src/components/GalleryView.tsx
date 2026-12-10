"use client";
import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import type { GalleryItem } from "@/lib/data";

const NAMES: Record<string, string> = { painting: "Paintings", drawing: "Drawings", sculpture: "Sculpture", marble: "Marble work", installation: "Installations", experimental: "Material experiments", experiment: "Material experiments", research: "Research documentation", sketchbook: "Sketchbooks", process: "Process", video: "Videos" };

export default function GalleryView({ items }: { items: GalleryItem[] }) {
  const cats = useMemo(() => ["all", ...Array.from(new Set(items.map((i) => i.category)))], [items]);
  const [cat, setCat] = useState("all");
  const [open, setOpen] = useState<number | null>(null);
  const list = items.filter((i) => cat === "all" || i.category === cat);
  const step = useCallback((d: number) => setOpen((o) => (o === null ? o : (o + d + list.length) % list.length)), [list.length]);
  useEffect(() => {
    if (open === null) return;
    const k = (e: KeyboardEvent) => { if (e.key === "Escape") setOpen(null); if (e.key === "ArrowRight") step(1); if (e.key === "ArrowLeft") step(-1); };
    window.addEventListener("keydown", k); document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", k); document.body.style.overflow = ""; };
  }, [open, step]);
  const cur = open !== null ? list[open] : null;
  return (
    <>
      <div className="chips" role="group" aria-label="Filter" style={{ marginBottom: 36 }}>
        {cats.map((c) => <button key={c} className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c === "all" ? "Everything" : NAMES[c] || c}</button>)}
      </div>
      <div className="masonry">
        {list.map((g, i) => (
          <figure key={g.media_url + i} style={{ margin: 0 }}>
            <button onClick={() => setOpen(i)} style={{ padding: 0, border: 0, background: "none", cursor: "zoom-in", display: "block", width: "100%" }} aria-label={`View ${g.title} full screen`}>
              <Image src={g.media_url} alt={g.title} width={900} height={1100} sizes="(max-width: 860px) 100vw, 33vw" quality={85} style={{ width: "100%", height: "auto" }} />
            </button>
            <figcaption className="walllabel"><b>{g.title}</b>{[g.year, g.medium, g.dimensions].filter(Boolean).join(" · ") || g.caption}</figcaption>
          </figure>
        ))}
      </div>
      {cur && (
        <div className="lightbox" role="dialog" aria-modal="true" aria-label={cur.title}>
          <button className="x" onClick={() => setOpen(null)} aria-label="Close">×</button>
          <div className="lb-img">
            {cur.video_url ? <video src={cur.video_url} controls style={{ width: "100%", height: "100%" }} /> : <Image src={cur.media_url} alt={cur.title} fill sizes="100vw" quality={90} />}
          </div>
          <div className="lb-bar">
            <div><b style={{ fontFamily: "var(--display)", fontWeight: 400, fontSize: 22 }}>{cur.title}</b><br /><span className="small" style={{ color: "#c9c6d6" }}>{[cur.year, cur.medium, cur.dimensions].filter(Boolean).join(" · ") || cur.caption}</span></div>
            <div className="row">
              {cur.href && <Link className="btn line" href={cur.href}>Details</Link>}
              <button className="btn line" onClick={() => step(-1)}>Previous</button>
              <button className="btn line" onClick={() => step(1)}>Next</button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
