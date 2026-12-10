import { requireStaff, atLeast } from "@/lib/admin/auth";
import { getSettings } from "@/lib/data";
import { supabaseUser } from "@/lib/supabase/server";
import { bookingDefaults } from "@/content/seed";
import SettingsForm, { BookingSettingsForm } from "@/components/admin/SettingsForm";

export default async function Settings() {
  const staff = await requireStaff("viewer");
  const s = await getSettings();
  const { data: b } = await (await supabaseUser()).from("booking_settings").select("*").eq("id", 1).maybeSingle();
  return (
    <div className="adm-page">
      <header className="adm-head"><h1>Settings</h1><p>Contact details, colours, search appearance and booking rules.</p></header>
      <section className="adm-card">
        <h2>Booking rules</h2>
        <p className="adm-muted">Opening hours are set in <a href="/admin/c/availability">Weekly hours</a>; holidays in <a href="/admin/c/closures">Holidays and special hours</a>.</p>
        <BookingSettingsForm initial={{ ...bookingDefaults, ...(b || {}) }} readOnly={!atLeast(staff, "manager")} />
      </section>
      <section className="adm-card">
        <h2>Website</h2>
        {!atLeast(staff, "owner") && <p className="adm-note">Only an owner can change these.</p>}
        <SettingsForm initial={s} readOnly={!atLeast(staff, "owner")} />
      </section>
    </div>
  );
}
