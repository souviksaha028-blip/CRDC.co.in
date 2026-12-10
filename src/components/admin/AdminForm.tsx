"use client";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import type { Field } from "@/lib/admin/collections";
import { attachmentLink, deleteRow, saveRow } from "@/app/admin/actions";
import { uploadMedia } from "./upload";
import RichText from "./RichText";
import { WEEKDAYS } from "@/lib/admin/view";

export type FormField = Omit<Field, "options"> & { options?: { value: string; label: string }[]; value: unknown; attachments?: string[] };
type Img = { url: string; alt: string; caption: string };
type Line = { label: string; qty: number; unit_price_inr: number };

export default function AdminForm({ collection, id, fields, readOnly, canDelete }: { collection: string; id: string | null; fields: FormField[]; readOnly: boolean; canDelete: boolean }) {
  const router = useRouter();
  const initial = useMemo(() => Object.fromEntries(fields.filter((f) => f.type !== "readonly").map((f) => [f.name, f.value ?? (f.type === "images" || f.type === "lines" ? [] : f.type === "boolean" ? false : "")])), [fields]);
  const [vals, setVals] = useState<Record<string, unknown>>(initial);
  const [dirty, setDirty] = useState(false);
  const [busy, setBusy] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const set = (k: string, v: unknown) => { setVals((s) => ({ ...s, [k]: v })); setDirty(true); };

  useEffect(() => {
    const h = (e: BeforeUnloadEvent) => { if (dirty) e.preventDefault(); };
    addEventListener("beforeunload", h); return () => removeEventListener("beforeunload", h);
  }, [dirty]);

  async function save(e: React.FormEvent) {
    e.preventDefault(); setBusy(true); setMsg(null);
    const body = { ...vals };
    for (const f of fields) if (f.type === "images" || f.type === "lines") body[f.name] = JSON.stringify(vals[f.name] || []);
    const r = await saveRow(collection, id, body);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error || "Could not save." });
    setDirty(false);
    setMsg({ ok: true, text: r.notice ? `Saved. ${r.notice}` : "Saved. The website is updated." });
    if (!id && r.id) router.replace(`/admin/c/${collection}/${r.id}`); else router.refresh();
  }
  async function remove() {
    if (!id || !confirm("Delete this permanently? This cannot be undone. To hide it instead, untick Published/Visible.")) return;
    setBusy(true);
    const r = await deleteRow(collection, id);
    setBusy(false);
    if (!r.ok) return setMsg({ ok: false, text: r.error || "Could not delete." });
    setDirty(false); router.push(`/admin/c/${collection}`);
  }

  return (
    <form onSubmit={save} className="adm-form">
      {fields.some((f) => f.type === "readonly") && (
        <dl className="adm-record">
          {fields.filter((f) => f.type === "readonly").map((f) => (
            <div key={f.name} className={f.full ? "full" : ""}><dt>{f.label}</dt><dd>{f.attachments ? <Attachments paths={f.attachments} /> : String(f.value ?? "—")}</dd>{f.hint && <small>{f.hint}</small>}</div>
          ))}
        </dl>
      )}
      <fieldset disabled={readOnly || busy}>
        <div className="adm-grid">
          {fields.filter((f) => f.type !== "readonly").map((f) => (
            <div key={f.name} className={`adm-field ${f.full || ["richtext", "images", "lines", "json"].includes(f.type) ? "full" : ""} ${f.type === "boolean" ? "check" : ""}`}>
              <Widget f={f} v={vals[f.name]} set={(v) => set(f.name, v)} />
              {f.hint && f.type !== "boolean" && <small>{f.hint}</small>}
            </div>
          ))}
        </div>
      </fieldset>
      {!readOnly && (
        <div className="adm-savebar">
          <button className="btn" disabled={busy}>{busy ? "Saving…" : id ? "Save changes" : "Create"}</button>
          {dirty && <span className="adm-muted">Unsaved changes</span>}
          {msg && <span role="status" className={msg.ok ? "adm-ok" : "adm-err"}>{msg.text}</span>}
          {canDelete && <button type="button" className="adm-danger" onClick={remove} disabled={busy}>Delete</button>}
        </div>
      )}
    </form>
  );
}

function Widget({ f, v, set }: { f: FormField; v: unknown; set: (v: unknown) => void }) {
  const id = `f-${f.name}`;
  const lab = <label htmlFor={id}>{f.label}{f.required && <span aria-hidden> *</span>}</label>;
  const str = v == null ? "" : String(v);
  switch (f.type) {
    case "readonly":
      return <>{lab}{f.attachments ? <Attachments paths={f.attachments} /> : <div id={id} className="adm-ro">{str}</div>}</>;
    case "textarea": return <>{lab}<textarea id={id} rows={4} value={str} onChange={(e) => set(e.target.value)} required={f.required} /></>;
    case "json": return <>{lab}<textarea id={id} rows={5} className="mono" value={str} onChange={(e) => set(e.target.value)} /></>;
    case "boolean": return <label className="adm-check"><input id={id} type="checkbox" checked={!!v} onChange={(e) => set(e.target.checked)} /> <span>{f.label}{f.hint && <small> {f.hint}</small>}</span></label>;
    case "select": return <>{lab}<select id={id} value={str} onChange={(e) => set(e.target.value)} required={f.required}><option value="">—</option>{f.options?.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}</select></>;
    case "weekday": return <>{lab}<select id={id} value={str} onChange={(e) => set(e.target.value)} required>{WEEKDAYS.map((d, i) => <option key={d} value={i}>{d}</option>)}</select></>;
    case "number": case "money": return <>{lab}<input id={id} type="number" inputMode="numeric" step={f.type === "money" ? 1 : "any"} min={0} value={str} onChange={(e) => set(e.target.value)} required={f.required} /></>;
    case "date": return <>{lab}<input id={id} type="date" value={str} onChange={(e) => set(e.target.value)} required={f.required} /></>;
    case "time": return <>{lab}<input id={id} type="time" value={str} onChange={(e) => set(e.target.value)} required={f.required} /></>;
    case "datetime": return <>{lab}<input id={id} type="datetime-local" value={str} onChange={(e) => set(e.target.value)} required={f.required} /><small>India time (IST)</small></>;
    case "richtext": return <>{lab}<RichText value={str} onChange={set} /></>;
    case "image": return <>{lab}<ImageField id={id} value={str} onChange={set} /></>;
    case "images": return <>{lab}<ImagesField value={(v as Img[]) || []} onChange={set} /></>;
    case "lines": return <>{lab}<LinesField value={(v as Line[]) || []} onChange={set} /></>;
    case "slug": return <>{lab}<input id={id} value={str} onChange={(e) => set(e.target.value)} placeholder="Made from the title if left empty" /></>;
    default: return <>{lab}<input id={id} value={str} onChange={(e) => set(e.target.value)} required={f.required} /></>;
  }
}

function useUpload() {
  const [busy, setBusy] = useState(false), [err, setErr] = useState("");
  async function run(files: FileList | null, each: (url: string) => void) {
    if (!files?.length) return;
    setBusy(true); setErr("");
    try { for (const file of Array.from(files)) each(await uploadMedia(file)); } catch (e) { setErr((e as Error).message); }
    setBusy(false);
  }
  return { busy, err, run };
}

function ImageField({ id, value, onChange }: { id: string; value: string; onChange: (v: string) => void }) {
  const up = useUpload();
  return (
    <div className="adm-img">
      {value && (/\.pdf$/i.test(value) ? <a href={value} target="_blank">Open file</a> : /* eslint-disable-next-line @next/next/no-img-element */ <img src={value} alt="" />)}
      <div className="adm-img-ctl">
        <input id={id} value={value} onChange={(e) => onChange(e.target.value)} placeholder="Upload, or paste an image address" />
        <label className="btn line small">{up.busy ? "Uploading…" : "Upload"}<input type="file" hidden accept="image/*,video/mp4,video/webm,application/pdf" onChange={(e) => up.run(e.target.files, onChange)} /></label>
        {value && <button type="button" className="adm-link" onClick={() => onChange("")}>Remove</button>}
      </div>
      {up.err && <p className="adm-err">{up.err}</p>}
    </div>
  );
}

function ImagesField({ value, onChange }: { value: Img[]; onChange: (v: Img[]) => void }) {
  const up = useUpload();
  const list = [...value];
  const move = (i: number, d: number) => { const j = i + d; if (j < 0 || j >= list.length) return; [list[i], list[j]] = [list[j], list[i]]; onChange(list); };
  return (
    <div className="adm-imgs">
      {value.map((im, i) => (
        <div key={im.url + i} className="adm-imgs-item">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={im.url} alt="" />
          <div>
            <input value={im.alt} placeholder="Describe the image for screen readers" aria-label="Alt text" onChange={(e) => { list[i] = { ...im, alt: e.target.value }; onChange(list); }} />
            <input value={im.caption} placeholder="Caption (optional)" aria-label="Caption" onChange={(e) => { list[i] = { ...im, caption: e.target.value }; onChange(list); }} />
            <div className="adm-row-ctl">
              {i === 0 ? <b className="adm-muted">Cover</b> : <button type="button" className="adm-link" onClick={() => move(i, -1)}>Move up</button>}
              {i < value.length - 1 && <button type="button" className="adm-link" onClick={() => move(i, 1)}>Move down</button>}
              <button type="button" className="adm-link danger" onClick={() => onChange(value.filter((_, j) => j !== i))}>Remove</button>
            </div>
          </div>
        </div>
      ))}
      <label className="btn line small">{up.busy ? "Uploading…" : "Add photographs"}<input type="file" hidden multiple accept="image/*" onChange={(e) => { const acc = [...value]; up.run(e.target.files, (url) => { acc.push({ url, alt: "", caption: "" }); onChange([...acc]); }); }} /></label>
      {up.err && <p className="adm-err">{up.err}</p>}
    </div>
  );
}

function LinesField({ value, onChange }: { value: Line[]; onChange: (v: Line[]) => void }) {
  const rows = value.length ? value : [{ label: "", qty: 1, unit_price_inr: 0 }];
  const upd = (i: number, p: Partial<Line>) => onChange(rows.map((r, j) => (j === i ? { ...r, ...p } : r)));
  const total = rows.reduce((t, r) => t + (Number(r.qty) || 0) * (Number(r.unit_price_inr) || 0), 0);
  return (
    <div className="adm-lines">
      <table className="adm-table">
        <thead><tr><th>Item</th><th>Qty</th><th>Unit price (₹)</th><th>Amount</th><th /></tr></thead>
        <tbody>
          {rows.map((r, i) => (
            <tr key={i}>
              <td><input value={r.label} onChange={(e) => upd(i, { label: e.target.value })} placeholder="e.g. Pigment research, 6 hours" aria-label="Item" /></td>
              <td><input type="number" min={0} step="any" value={r.qty} onChange={(e) => upd(i, { qty: Number(e.target.value) })} aria-label="Quantity" /></td>
              <td><input type="number" min={0} value={r.unit_price_inr} onChange={(e) => upd(i, { unit_price_inr: Number(e.target.value) })} aria-label="Unit price" /></td>
              <td>₹{Math.round((Number(r.qty) || 0) * (Number(r.unit_price_inr) || 0)).toLocaleString("en-IN")}</td>
              <td><button type="button" className="adm-link danger" onClick={() => onChange(rows.filter((_, j) => j !== i))} aria-label="Remove line">×</button></td>
            </tr>
          ))}
        </tbody>
        <tfoot><tr><td colSpan={3}><button type="button" className="adm-link" onClick={() => onChange([...rows, { label: "", qty: 1, unit_price_inr: 0 }])}>+ Add line</button></td><td><b>₹{Math.round(total).toLocaleString("en-IN")}</b></td><td /></tr></tfoot>
      </table>
    </div>
  );
}

function Attachments({ paths }: { paths: string[] }) {
  if (!paths.length) return <div className="adm-ro">—</div>;
  return (
    <div className="adm-ro">
      {paths.map((p) => (
        <button key={p} type="button" className="adm-link" onClick={async () => { const u = await attachmentLink(p); if (u) open(u, "_blank"); }}>{p.split("/").pop()}</button>
      ))}
    </div>
  );
}
