import "server-only";
import { redirect } from "next/navigation";
import { hasDb } from "../env";
import { supabaseUser } from "../supabase/server";
import { ROLE_LEVEL, type Role } from "./collections";

export type Staff = { id: string; email: string; name: string | null; role: Role };

/** Returns the signed-in staff member, or null. Never trusts the client: role is read from the database. */
export async function getStaff(): Promise<Staff | null> {
  if (!hasDb()) return null;
  const db = await supabaseUser();
  const { data: { user } } = await db.auth.getUser();
  if (!user) return null;
  const { data } = await db.from("profiles").select("full_name, role").eq("id", user.id).maybeSingle();
  if (!data?.role) return null;
  return { id: user.id, email: user.email || "", name: data.full_name, role: data.role as Role };
}

export async function requireStaff(min: Role = "viewer"): Promise<Staff> {
  const s = await getStaff();
  if (!s) redirect("/admin/login");
  if (ROLE_LEVEL[s.role] < ROLE_LEVEL[min]) throw new Error(`This needs ${min} access.`);
  return s;
}

export const atLeast = (s: Staff | null, min: Role) => !!s && ROLE_LEVEL[s.role] >= ROLE_LEVEL[min];
