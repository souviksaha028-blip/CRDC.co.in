"use server";
import type { NavItem } from "@/lib/nav";
import { navToText, textToNav } from "@/lib/navText";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { fromZonedTime } from "date-fns-tz";
import { byKey, canEdit, type Field } from "@/lib/admin/collections";
import { getStaff, requireStaff } from "@/lib/admin/auth";
import { supabaseAdmin, supabaseUser } from "@/lib/supabase/server";
import { cleanHtml } from "@/lib/sanitize";
import { makeRef, slugify } from "@/lib/ids";
import { env } from "@/lib/env";
import { letter, sendMail } from "@/lib/email";
import { inr } from "@/lib/format";

const TZ = "Asia/Kolkata";
type Row = Record<string, unknown>;
export type SaveResult = { ok: boolean; error?: string; id?: string; notice?: string };

async function audit(actor: string, action: string, target: string, detail?: unknown) {
  try { await supabaseAdmin().from("audit_log").insert({ actor, action, target, detail }); } catch { /* audit is best-effort */ }
}

/** Convert one submitted value to what the column expects. Runs on the server, whatever the browser sent. */
function coerce(f: Field, v: unknown): unknown {
  const s = typeof v === "string" ? v.trim() : v;
  switch (f.type) {
    case "number": case "money": case "weekday": { if (s === "" || s == null) return null; const n = Number(s); if (!Number.isFinite(n)) throw new Error(`${f.label} must be a number`); return f.type === "money" ? Math.round(n) : n; }
    case "boolean": return s === true || s === "on" || s === "true";
    case "richtext": return cleanHtml(String(s || ""));
    case "tags": return String(s || "").split(",").map((x) => x.trim()).filter(Boolean);
    case "datetime": return s ? fromZonedTime(String(s), TZ).toISOString() : null;
    case "date": case "time": return s || null;
    case "images": { const arr = typeof s === "string" ? JSON.parse(s || "[]") : s; return (Array.isArray(arr) ? arr : []).filter((i) => i && typeof i.url === "string").map((i) => ({ url: i.url, alt: String(i.alt || ""), caption: String(i.caption || "") })); }
    case "json": { if (!s) return {}; try { return typeof s === "string" ? JSON.parse(s) : s; } catch { throw new Error(`${f.label}: not valid JSON`); } }
    case "lines": { const arr = typeof s === "string" ? JSON.parse(s || "[]") : s; return (Array.isArray(arr) ? arr : []).filter((l) => l?.label).map((l) => ({ label: String(l.label), qty: Number(l.qty) || 1, unit_price_inr: Math.round(Number(l.unit_price_inr) || 0) })); }
    default: return s === "" ? null : s;
  }
}

export async function saveRow(key: string, id: string | null, values: Row): Promise<SaveResult> {
  const staff = await getStaff();
  const c = byKey(key);
  if (!staff || !c) return { ok: false, error: "Not signed in." };
  if (!canEdit(staff.role, c)) return { ok: false, error: "Your role can view this but not change it." };
  const db = await supabaseUser();
  const row: Row = {};
  try {
    for (const f of c.fields) {
      if (f.type === "readonly" || f.name.includes(".") || !(f.name in values)) continue;
      row[f.name] = coerce(f, values[f.name]);
      if (f.required && (row[f.name] == null || row[f.name] === "")) return { ok: false, error: `${f.label} is required.` };
    }
    for (const f of c.fields.filter((f) => f.type === "slug")) {
      if (!row[f.name] && f.from) row[f.name] = slugify(String(row[f.from] || values[f.from] || ""));
      if (row[f.name]) row[f.name] = slugify(String(row[f.name]));
    }
  } catch (e) { return { ok: false, error: (e as Error).message }; }

  let before: Row | null = null;
  if (id) before = (await db.from(c.table).select("*").eq("id", id).maybeSingle()).data;

  // ---- Quotations: resolve the client and enquiry, compute the total
  if (c.table === "quotes") {
    const email = String(row.customer_email || "").toLowerCase();
    if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter the client's email." };
    const { data: cust, error: ce } = await db.from("customers").upsert({ email, ...(row.customer_name ? { name: row.customer_name } : {}) }, { onConflict: "email" }).select("id").single();
    if (ce || !cust) return { ok: false, error: ce?.message || "Could not save the client." };
    row.customer_id = cust.id;
    if (row.enquiry_ref) {
      const { data: enq } = await db.from("enquiries").select("id").eq("ref", String(row.enquiry_ref).toUpperCase()).maybeSingle();
      if (!enq) return { ok: false, error: `No enquiry with reference ${row.enquiry_ref}.` };
      row.enquiry_id = enq.id;
    }
    delete row.customer_email; delete row.customer_name; delete row.enquiry_ref;
    const lines = (row.lines as { qty: number; unit_price_inr: number }[]) || [];
    row.total_inr = lines.reduce((t, l) => t + l.qty * l.unit_price_inr, 0);
    if (!row.total_inr) return { ok: false, error: "Add at least one priced line. The client is asked to pay what the quotation says, so it needs a total." };
    if (!id) row.ref = makeRef("Q");
    if (before && ["deposit_paid", "paid"].includes(String(before.status)) && row.total_inr !== before.total_inr)
      return { ok: false, error: "A payment has already been made against this quotation; create a new quotation instead of changing its total." };
  }

  const q = id ? db.from(c.table).update(row).eq("id", id) : db.from(c.table).insert(row);
  const { data, error } = await q.select("*").single();
  if (error) {
    const msg = error.code === "23505" ? "Another entry already uses this URL name or reference." : error.code === "42501" ? "Your role does not allow this change." : error.message;
    return { ok: false, error: msg };
  }
  await audit(staff.id, id ? "update" : "create", `${c.table}:${data.id}`);

  const notice = await afterSave(c.table, before, data);
  revalidatePath("/", "layout");
  return { ok: true, id: data.id, notice };
}

/** Client emails that follow an admin change. Each reports honestly whether it was sent. */
async function afterSave(table: string, before: Row | null, row: Row): Promise<string | undefined> {
  const db = await supabaseUser();
  const sent = (r: { sent: boolean }, what: string) => (r.sent ? `${what} emailed to the client.` : `${what} could not be emailed (email is not configured). Send it to the client yourself.`);
  if (table === "quotes" && row.status === "sent" && before?.status !== "sent") {
    const { data: cust } = await db.from("customers").select("email,name").eq("id", row.customer_id).single();
    const link = `${env.siteUrl}/quote/${row.token}`;
    const r = await sendMail({ to: cust!.email, subject: `Your CRDC quotation ${row.ref}`, html: letter(`Quotation for ${row.title}`, [["Reference", row.ref], ["Total", inr(Number(row.total_inr))], ["Deposit", `${row.deposit_percent}%`], ["Valid until", row.valid_until || "—"], ["Review and pay", link]], String(row.notes || "")) });
    return `${sent(r, "Quotation link")} Link: ${link}`;
  }
  if (table === "bookings" && row.meeting_link && row.meeting_link !== before?.meeting_link && row.status === "confirmed") {
    const { data: cust } = await db.from("customers").select("email").eq("id", row.customer_id).single();
    return sent(await sendMail({ to: cust!.email, subject: `Meeting link for ${row.ref}`, html: letter("Your consultation link", [["Reference", row.ref], ["Join", row.meeting_link]]) }), "Meeting link");
  }
  if (table === "bookings" && row.status === "cancelled" && before?.status === "confirmed") {
    return "Booking cancelled and the time released. If a refund is due, issue it from the Razorpay dashboard; the payment record updates automatically.";
  }
  if (table === "orders" && row.status === "shipped" && before?.status !== "shipped") {
    const { data: cust } = await db.from("customers").select("email").eq("id", row.customer_id).single();
    return sent(await sendMail({ to: cust!.email, subject: `Your CRDC order ${row.ref} has shipped`, html: letter("Your artwork is on its way", [["Order", row.ref], ["Carrier", row.tracking_carrier || "—"], ["Tracking", row.tracking_number || "—"], ["Track online", `${env.siteUrl}/order/${row.ref}`]]) }), "Shipping notice");
  }
}

export async function deleteRow(key: string, id: string): Promise<SaveResult> {
  const staff = await getStaff();
  const c = byKey(key);
  if (!staff || !c || !canEdit(staff.role, c)) return { ok: false, error: "Not allowed." };
  if (["bookings", "orders", "payments", "enquiries", "workshop_registrations"].includes(c.table)) return { ok: false, error: "Business records are kept for your accounts. Change the status to cancelled or archived instead." };
  const { error } = await (await supabaseUser()).from(c.table).delete().eq("id", id);
  if (error) return { ok: false, error: error.code === "23503" ? "Other records still refer to this entry. Hide it instead of deleting it." : error.message };
  await audit(staff.id, "delete", `${c.table}:${id}`);
  revalidatePath("/", "layout");
  return { ok: true };
}

// ---------------------------------------------------------------- Settings, staff, media
export async function saveSettings(data: Row): Promise<SaveResult> {
  const staff = await requireStaff("owner");
  if (data.nav !== undefined) {
    const checked = textToNav(navToText(data.nav as NavItem[]));
    if (checked.error) return { ok: false, error: `Navigation: ${checked.error}` };
    data = { ...data, nav: checked.nav };
  }
  if (data.heading_font !== undefined && !["kutila", "tiro"].includes(String(data.heading_font))) data = { ...data, heading_font: "kutila" };
  const db = await supabaseUser();
  const { error } = await db.from("site_settings").upsert({ id: 1, data, updated_at: new Date().toISOString() });
  if (error) return { ok: false, error: error.message };
  await audit(staff.id, "update", "site_settings");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function saveBookingSettings(values: Row): Promise<SaveResult> {
  const staff = await requireStaff("manager");
  const ints = ["min_notice_hours", "horizon_days", "buffer_min", "max_per_day", "slot_step_min", "hold_minutes", "change_cutoff_hours"];
  const row: Row = { id: 1, timezone: String(values.timezone || TZ), cancellation_policy: values.cancellation_policy || null, in_person_address: values.in_person_address || null };
  for (const k of ints) { const n = parseInt(String(values[k]), 10); if (!Number.isFinite(n) || n < 0) return { ok: false, error: `${k.replace(/_/g, " ")} must be a whole number.` }; row[k] = n; }
  try { new Intl.DateTimeFormat("en", { timeZone: String(row.timezone) }); } catch { return { ok: false, error: "Unknown time zone. Use a name like Asia/Kolkata." }; }
  if ((row.slot_step_min as number) < 5 || (row.hold_minutes as number) < 5) return { ok: false, error: "Slot step and payment hold must be at least 5 minutes." };
  const { error } = await (await supabaseUser()).from("booking_settings").upsert(row);
  if (error) return { ok: false, error: error.message };
  await audit(staff.id, "update", "booking_settings");
  revalidatePath("/", "layout");
  return { ok: true };
}

export async function setStaffRole(userId: string, role: string | null): Promise<SaveResult> {
  const staff = await requireStaff("owner");
  if (userId === staff.id && role !== "owner") return { ok: false, error: "You cannot remove your own owner access. Ask another owner." };
  if (role && !["owner", "manager", "editor", "viewer"].includes(role)) return { ok: false, error: "Unknown role." };
  const { error } = await (await supabaseUser()).from("profiles").update({ role }).eq("id", userId);
  if (error) return { ok: false, error: error.message };
  await audit(staff.id, "role", `profiles:${userId}`, { role });
  revalidatePath("/admin/staff");
  return { ok: true };
}

export async function inviteStaff(email: string, role: string): Promise<SaveResult> {
  const staff = await requireStaff("owner");
  if (!/^\S+@\S+\.\S+$/.test(email)) return { ok: false, error: "Enter a valid email." };
  if (!["manager", "editor", "viewer", "owner"].includes(role)) return { ok: false, error: "Unknown role." };
  const admin = supabaseAdmin();
  const { data, error } = await admin.auth.admin.inviteUserByEmail(email, { redirectTo: `${env.siteUrl}/admin/auth/callback` });
  if (error) return { ok: false, error: error.message };
  await admin.from("profiles").upsert({ id: data.user.id, role });
  await audit(staff.id, "invite", `profiles:${data.user.id}`, { email, role });
  revalidatePath("/admin/staff");
  return { ok: true, notice: `Invitation sent to ${email}.` };
}

export async function recordMedia(item: { url: string; storage_path: string; kind: string; alt?: string; width?: number; height?: number }) {
  await requireStaff("editor");
  const { error } = await (await supabaseUser()).from("media").insert(item);
  if (error) return { ok: false, error: error.message };
  revalidatePath("/admin/media");
  return { ok: true };
}

export async function signOut() {
  await (await supabaseUser()).auth.signOut();
  redirect("/admin/login");
}

/** Private enquiry attachments open through short-lived links. */
export async function attachmentLink(path: string): Promise<string | null> {
  await requireStaff("viewer");
  if (!/^incoming\/[\w-]+\/[\w.-]+$/.test(path)) return null;
  const { data } = await (await supabaseUser()).storage.from("enquiry-uploads").createSignedUrl(path, 600);
  return data?.signedUrl || null;
}
