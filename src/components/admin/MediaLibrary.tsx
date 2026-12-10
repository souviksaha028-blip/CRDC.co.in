"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { uploadMedia } from "./upload";

type M = { id: string; url: string; kind: string; alt: string | null; width: number | null; height: number | null; created_at: string };
export default function MediaLibrary({ items, canUpload }: { items: M[]; canUpload: boolean }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false), [err, setErr] = useState(""), [copied, setCopied] = useState("");
  async function up(files: FileList | null) {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try { for (const f of Array.from(files)) await uploadMedia(f); } catch (e) { setErr((e as Error).message); }
    setBusy(false); router.refresh();
  }
  return (
    <>
      {canUpload && (
        <label className="adm-drop" onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); up(e.dataTransfer.files); }}>
          <input type="file" hidden multiple accept="image/*,video/mp4,video/webm,application/pdf" onChange={(e) => up(e.target.files)} />
          <b>{busy ? "Uploading…" : "Drop files here or choose files"}</b>
          <small>JPG, PNG, WebP, AVIF, MP4, WebM or PDF · up to 100 MB each</small>
        </label>
      )}
      {err && <p className="adm-err">{err}</p>}
      <div className="adm-media">
        {items.map((m) => (
          <figure key={m.id}>
            {m.kind === "image" ? /* eslint-disable-next-line @next/next/no-img-element */ <img src={m.url} alt={m.alt || ""} loading="lazy" /> : <div className="adm-file">{m.kind === "video" ? "Video" : "PDF"}</div>}
            <figcaption>
              <span>{m.width ? `${m.width}×${m.height}` : m.kind}</span>
              <button type="button" className="adm-link" onClick={() => { navigator.clipboard.writeText(m.url); setCopied(m.id); }}>{copied === m.id ? "Copied" : "Copy address"}</button>
            </figcaption>
          </figure>
        ))}
        {!items.length && <p className="adm-muted">No uploads yet.</p>}
      </div>
    </>
  );
}
