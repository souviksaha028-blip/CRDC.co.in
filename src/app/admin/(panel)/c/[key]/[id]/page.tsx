import Link from "next/link";
import { notFound } from "next/navigation";
import { byKey, canEdit } from "@/lib/admin/collections";
import { requireStaff } from "@/lib/admin/auth";
import { supabaseUser } from "@/lib/supabase/server";
import { get, localInput, show } from "@/lib/admin/view";
import AdminForm, { type FormField } from "@/components/admin/AdminForm";
import { env } from "@/lib/env";

const LOOKUPS: Record<string, { table: string; label: string }> = {
  category_id: { table: "service_categories", label: "name" },
  project_id: { table: "research_projects", label: "title" },
};

export default async function Edit({ params }: { params: Promise<{ key: string; id: string }> }) {
  const { key, id } = await params;
  const c = byKey(key);
  if (!c) notFound();
  const staff = await requireStaff("viewer");
  const db = await supabaseUser();
  const isNew = id === "new";
  if (isNew && c.noCreate) notFound();
  let row: Record<string, unknown> = {};
  if (!isNew) {
    const { data } = await db.from(c.table).select(c.select || "*").eq("id", id).maybeSingle();
    if (!data) notFound();
    row = data as unknown as Record<string, unknown>;
  }
  if (c.table === "quotes" && !isNew) {
    const { data: cu } = await db.from("customers").select("email,name").eq("id", row.customer_id).maybeSingle();
    row.customer_email = cu?.email; row.customer_name = cu?.name;
    if (row.enquiry_id) row.enquiry_ref = (await db.from("enquiries").select("ref").eq("id", row.enquiry_id).maybeSingle()).data?.ref;
  }

  const fields: FormField[] = [];
  for (const f of c.fields) {
    const v = get(row, f.name);
    let options = f.options?.map((o) => ({ value: o, label: o.replace(/_/g, " ") }));
    if (LOOKUPS[f.name]) {
      const l = LOOKUPS[f.name];
      const { data } = await db.from(l.table).select(`id, ${l.label}`).order(l.label);
      options = ((data || []) as unknown as Record<string, string>[]).map((o) => ({ value: o.id, label: o[l.label] }));
    }
    let value: unknown = v;
    if (f.type === "readonly") value = show(v, f.name);
    else if (f.type === "datetime") value = localInput(v);
    else if (f.type === "tags") value = Array.isArray(v) ? v.join(", ") : "";
    else if (f.type === "json") value = v ? JSON.stringify(v, null, 2) : "";
    else if (f.type === "time") value = typeof v === "string" ? v.slice(0, 5) : "";
    else if (isNew && f.type === "boolean") value = ["published", "active", "in_shop", "certificate", "closed"].includes(f.name);
    else if (isNew && f.name === "status" && options) value = options[0].value;
    else if (isNew && f.name === "deposit_percent") value = 50;
    else if (isNew && f.name === "artist") value = "Souvik Saha";
    fields.push({ ...f, options, value, attachments: f.name === "attachments" && Array.isArray(v) ? (v as string[]) : undefined });
  }

  const editable = canEdit(staff.role, c);
  const pub = !isNew && c.publicPath ? c.publicPath(row) : null;
  return (
    <div className="adm-page">
      <header className="adm-head row">
        <div>
          <p className="adm-crumb"><Link href={`/admin/c/${key}`}>{c.label}</Link></p>
          <h1>{isNew ? `New ${c.singular.toLowerCase()}` : String(row.title || row.name || row.ref || row.date || c.singular)}</h1>
          {c.table === "quotes" && !isNew && <p className="adm-muted">Client link: <a href={`${env.siteUrl}/quote/${row.token}`} target="_blank">{`${env.siteUrl}/quote/${row.token}`}</a></p>}
        </div>
        {pub && <a className="btn line" href={pub} target="_blank">View on site ↗</a>}
      </header>
      {!editable && <p className="adm-note">Your role ({staff.role}) can read this but not change it.</p>}
      <AdminForm collection={key} id={isNew ? null : id} fields={fields} readOnly={!editable} canDelete={editable && !isNew && !c.noCreate} />
    </div>
  );
}
