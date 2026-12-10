import "server-only";
import { computeSlots } from "../booking/slots";
import { getBookingConfig } from "../data";
import { hasDb } from "../env";
import { supabaseAdmin } from "../supabase/server";

/** Busy blocks come from the bookings table (service role: customers' bookings are private). */
export async function busyBlocks(fromIso: string, toIso: string) {
  if (!hasDb() || !process.env.SUPABASE_SERVICE_ROLE_KEY) return [];
  const db = supabaseAdmin();
  await db.from("bookings").update({ status: "expired" }).eq("status", "held").lt("held_until", new Date().toISOString());
  const { data } = await db.from("bookings").select("starts_at, ends_at").in("status", ["held", "confirmed"]).gte("ends_at", fromIso).lte("starts_at", toIso);
  return data || [];
}

export async function availableDays(durationMin: number, mode?: string, now = new Date()) {
  const { settings, rules, overrides } = await getBookingConfig();
  const to = new Date(now.getTime() + (settings.horizon_days + 1) * 86400_000).toISOString();
  const busy = await busyBlocks(now.toISOString(), to);
  return { settings, days: computeSlots({ now, settings, rules, overrides, busy, durationMin, mode }) };
}
