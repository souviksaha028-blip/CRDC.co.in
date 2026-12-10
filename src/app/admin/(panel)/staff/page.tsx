import { requireStaff } from "@/lib/admin/auth";
import { supabaseAdmin } from "@/lib/supabase/server";
import StaffManager from "@/components/admin/StaffManager";

export default async function Staff() {
  const me = await requireStaff("owner");
  let people: { id: string; email: string; name: string | null; role: string | null; last: string | null }[] = [];
  let note = "";
  try {
    const admin = supabaseAdmin();
    const [{ data: users }, { data: profiles }] = await Promise.all([admin.auth.admin.listUsers({ perPage: 200 }), admin.from("profiles").select("id, full_name, role")]);
    const byId = new Map((profiles || []).map((p) => [p.id, p]));
    people = (users?.users || []).map((u) => ({ id: u.id, email: u.email || "", name: byId.get(u.id)?.full_name || null, role: byId.get(u.id)?.role || null, last: u.last_sign_in_at || null }))
      .sort((a, b) => Number(!!b.role) - Number(!!a.role));
  } catch { note = "SUPABASE_SERVICE_ROLE_KEY is not set on the server, so staff cannot be listed or invited here."; }
  return (
    <div className="adm-page">
      <header className="adm-head"><h1>Staff and roles</h1><p>Who can sign in to this dashboard, and what they can change.</p></header>
      <section className="adm-card">
        <dl className="adm-roles">
          <div><dt>Owner</dt><dd>Everything, including settings, colours and staff.</dd></div>
          <div><dt>Manager</dt><dd>Business: services, hours, prices, artworks, bookings, orders, quotations; plus all content.</dd></div>
          <div><dt>Editor</dt><dd>Content: journal, research, gallery, concepts, history, page text and media.</dd></div>
          <div><dt>Viewer</dt><dd>Can read bookings, orders and enquiries but change nothing (for an assistant or accountant).</dd></div>
        </dl>
      </section>
      {note ? <p className="adm-note">{note}</p> : <StaffManager people={people} me={me.id} />}
    </div>
  );
}
