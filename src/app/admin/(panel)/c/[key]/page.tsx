import Link from "next/link";
import Image from "next/image";
import { notFound } from "next/navigation";
import { byKey, canEdit } from "@/lib/admin/collections";
import { requireStaff } from "@/lib/admin/auth";
import { supabaseUser } from "@/lib/supabase/server";
import { get, show } from "@/lib/admin/view";

const PAGE = 50;

export default async function List({ params, searchParams }: { params: Promise<{ key: string }>; searchParams: Promise<Record<string, string | undefined>> }) {
  const { key } = await params;
  const sp = await searchParams;
  const c = byKey(key);
  if (!c) notFound();
  const staff = await requireStaff("viewer");
  const db = await supabaseUser();
  const page = Math.max(0, parseInt(sp.page || "0", 10) || 0);
  let q = db.from(c.table).select(c.select || "*", { count: "exact" });
  if (c.filter && sp[c.filter.field] && c.filter.options.includes(sp[c.filter.field]!)) q = q.eq(c.filter.field, sp[c.filter.field]!);
  const searchCol = ["ref", "title", "name", "email"].find((n) => c.fields.some((f) => f.name === n) || c.list.includes(n));
  if (sp.q && searchCol) q = q.ilike(searchCol, `%${sp.q.replace(/[%_,()]/g, " ")}%`);
  if (c.order) q = q.order(c.order[0], { ascending: c.order[1] });
  const { data, count, error } = await q.range(page * PAGE, page * PAGE + PAGE - 1);
  const rows = (data || []) as unknown as Record<string, unknown>[];
  const label = (n: string) => c.fields.find((f) => f.name === n)?.label || n.split(".")[0].replace(/_/g, " ").replace(/s$/, "");
  const qs = (o: Record<string, string | undefined>) => "?" + new URLSearchParams(Object.entries({ ...sp, ...o }).filter(([, v]) => v) as [string, string][]).toString();

  return (
    <div className="adm-page">
      <header className="adm-head row">
        <div><h1>{c.label}</h1><p>{count ?? 0} {count === 1 ? "entry" : "entries"}</p></div>
        {!c.noCreate && canEdit(staff.role, c) && <Link className="btn" href={`/admin/c/${key}/new`}>Add {c.singular.toLowerCase()}</Link>}
      </header>
      <form className="adm-filters">
        {searchCol && <input name="q" defaultValue={sp.q} placeholder={`Search by ${searchCol}`} aria-label="Search" />}
        {c.filter && (
          <select name={c.filter.field} defaultValue={sp[c.filter.field] || ""} aria-label={`Filter by ${c.filter.field}`}>
            <option value="">All</option>
            {c.filter.options.map((o) => <option key={o} value={o}>{o.replace(/_/g, " ")}</option>)}
          </select>
        )}
        {(searchCol || c.filter) && <button className="btn line">Apply</button>}
      </form>
      {error && <p className="adm-err">{error.message}</p>}
      <div className="adm-tablewrap">
        <table className="adm-table">
          <thead><tr>{c.list.map((n) => <th key={n}>{n === "images" || n === "media_url" ? "" : label(n)}</th>)}</tr></thead>
          <tbody>
            {rows.map((r) => (
              <tr key={String(r.id)}>
                {c.list.map((n, i) => {
                  const v = get(r, n);
                  let cell: React.ReactNode = show(v, n);
                  if (n === "images" || n === "media_url") {
                    const src = n === "images" ? (Array.isArray(v) && (v[0] as { url?: string })?.url) : (v as string);
                    cell = src ? <Image src={String(src)} alt="" width={56} height={56} className="adm-thumb" /> : null;
                  }
                  if (n === "status" || n === "evidence") cell = <span className={`adm-pill s-${String(v)}`}>{show(v)}</span>;
                  return <td key={n}>{i === 0 || (i === 1 && (c.list[0] === "images" || c.list[0] === "media_url")) ? <Link href={`/admin/c/${key}/${r.id}`}>{cell}</Link> : cell}</td>;
                })}
              </tr>
            ))}
            {!rows.length && <tr><td colSpan={c.list.length} className="adm-muted">Nothing here yet.</td></tr>}
          </tbody>
        </table>
      </div>
      {(count || 0) > PAGE && (
        <nav className="adm-pager">
          {page > 0 && <Link href={qs({ page: String(page - 1) })}>← Newer</Link>}
          <span>Page {page + 1} of {Math.ceil((count || 0) / PAGE)}</span>
          {(page + 1) * PAGE < (count || 0) && <Link href={qs({ page: String(page + 1) })}>Older →</Link>}
        </nav>
      )}
    </div>
  );
}
