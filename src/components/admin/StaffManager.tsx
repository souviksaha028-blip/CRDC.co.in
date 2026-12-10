"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { inviteStaff, setStaffRole } from "@/app/admin/actions";

type P = { id: string; email: string; name: string | null; role: string | null; last: string | null };
const ROLES = ["owner", "manager", "editor", "viewer"];

export default function StaffManager({ people, me }: { people: P[]; me: string }) {
  const router = useRouter();
  const [email, setEmail] = useState(""), [role, setRole] = useState("editor");
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null), [busy, setBusy] = useState(false);
  async function change(id: string, r: string) {
    setBusy(true);
    const res = await setStaffRole(id, r || null);
    setBusy(false); setMsg(res.ok ? { ok: true, text: "Role updated." } : { ok: false, text: res.error! }); router.refresh();
  }
  async function invite(e: React.FormEvent) {
    e.preventDefault(); setBusy(true);
    const res = await inviteStaff(email, role);
    setBusy(false); setMsg(res.ok ? { ok: true, text: res.notice! } : { ok: false, text: res.error! });
    if (res.ok) { setEmail(""); router.refresh(); }
  }
  return (
    <>
      <section className="adm-card">
        <h2>Invite someone</h2>
        <form onSubmit={invite} className="adm-inline">
          <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} placeholder="name@example.com" aria-label="Email" />
          <select value={role} onChange={(e) => setRole(e.target.value)} aria-label="Role">{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          <button className="btn" disabled={busy}>Send invitation</button>
        </form>
        {msg && <p role="status" className={msg.ok ? "adm-ok" : "adm-err"}>{msg.text}</p>}
      </section>
      <section className="adm-card">
        <h2>Accounts</h2>
        <table className="adm-table">
          <thead><tr><th>Email</th><th>Name</th><th>Last sign-in</th><th>Access</th></tr></thead>
          <tbody>
            {people.map((p) => (
              <tr key={p.id}>
                <td>{p.email}</td><td>{p.name || "—"}</td><td>{p.last ? new Date(p.last).toLocaleDateString("en-GB") : "Never"}</td>
                <td><select value={p.role || ""} disabled={busy || p.id === me} onChange={(e) => change(p.id, e.target.value)} aria-label={`Access for ${p.email}`}>
                  <option value="">No access</option>{ROLES.map((r) => <option key={r}>{r}</option>)}
                </select></td>
              </tr>
            ))}
          </tbody>
        </table>
      </section>
    </>
  );
}
