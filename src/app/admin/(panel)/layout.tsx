import Link from "next/link";
import { redirect } from "next/navigation";
import { getStaff } from "@/lib/admin/auth";
import { COLLECTIONS } from "@/lib/admin/collections";
import { Seal } from "@/components/Brand";
import { signOut } from "../actions";
import AdminNav from "@/components/admin/AdminNav";

export default async function Panel({ children }: { children: React.ReactNode }) {
  const staff = await getStaff();
  if (!staff) redirect("/admin/login");
  const groups = ["Business", "Content", "Laboratory", "Institution"] as const;
  const nav = [
    { title: "", items: [{ href: "/admin", label: "Overview" }] },
    ...groups.map((g) => ({ title: g, items: COLLECTIONS.filter((c) => c.group === g).map((c) => ({ href: `/admin/c/${c.key}`, label: c.label })) })),
    { title: "Site", items: [{ href: "/admin/media", label: "Media library" }, { href: "/admin/settings", label: "Settings" }, ...(staff.role === "owner" ? [{ href: "/admin/staff", label: "Staff and roles" }] : [])] },
  ];
  return (
    <div className="adm-shell">
      <aside className="adm-side">
        <Link href="/admin" className="adm-brand"><Seal className="adm-seal-sm" /> <span>CRDC</span></Link>
        <AdminNav groups={nav} />
        <div className="adm-me">
          <div>{staff.name || staff.email}</div>
          <small>{staff.role}</small>
          <div className="adm-me-links"><a href="/" target="_blank">View site ↗</a><form action={signOut}><button>Sign out</button></form></div>
        </div>
      </aside>
      <div className="adm-main">{children}</div>
    </div>
  );
}
