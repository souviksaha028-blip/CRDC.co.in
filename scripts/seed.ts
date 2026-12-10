/**
 * Copies the starting content (src/content/seed.ts) into Supabase.
 *   npm run seed
 * Safe to run more than once: existing entries are left as they are, so edits made in /admin are never overwritten.
 * Needs NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local.
 */
import { createClient } from "@supabase/supabase-js";
import * as seed from "../src/content/seed";

const url = process.env.NEXT_PUBLIC_SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key) { console.error("Set NEXT_PUBLIC_SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in .env.local first."); process.exit(1); }
const db = createClient(url, key, { auth: { persistSession: false } });
const p = (t?: string) => (t ? `<p>${t}</p>` : null);

async function bySlug(table: string, rows: object[]) {
  const { error } = await db.from(table).upsert(rows, { onConflict: "slug", ignoreDuplicates: true });
  report(table, rows.length, error);
}
async function ifEmpty(table: string, rows: object[]) {
  const { count } = await db.from(table).select("*", { count: "exact", head: true });
  if (count) return console.log(`  ${table}: already has ${count} rows, left unchanged`);
  const { error } = await db.from(table).insert(rows);
  report(table, rows.length, error);
}
function report(table: string, n: number, error: { message: string } | null) {
  if (error) { console.error(`✗ ${table}: ${error.message}`); process.exitCode = 1; } else console.log(`✓ ${table}: ${n}`);
}

async function main() {
  console.log("Seeding CRDC content…");
  const { data: s } = await db.from("site_settings").select("data").eq("id", 1).maybeSingle();
  if (!s || !Object.keys(s.data || {}).length) report("site_settings", 1, (await db.from("site_settings").upsert({ id: 1, data: seed.settings })).error);
  else console.log("  site_settings: already set, left unchanged");

  report("booking_settings", 1, (await db.from("booking_settings").update({ ...seed.bookingDefaults }).eq("id", 1).is("cancellation_policy", null)).error);

  const { error: pbErr } = await db.from("page_blocks").upsert(seed.pageBlocks, { onConflict: "page,key", ignoreDuplicates: true });
  report("page_blocks", seed.pageBlocks.length, pbErr);
  await ifEmpty("history_entries", seed.history.map((h, i) => ({ ...h, sort: i })));
  await ifEmpty("cv_entries", seed.cv.map((c, i) => ({ ...c, sort: i })));

  await bySlug("service_categories", seed.serviceCategories.map((c, i) => ({ ...c, sort: i })));
  const { data: cats } = await db.from("service_categories").select("id, slug");
  const catId = new Map((cats || []).map((c) => [c.slug, c.id]));
  await bySlug("services", seed.services.map(({ category, ...s }, i) => ({ ...s, category_id: catId.get(category), sort: i })));
  await ifEmpty("availability_rules", seed.availabilityRules);

  await bySlug("artworks", seed.artworks.map((a, i) => ({
    slug: a.slug, title: a.title, year: a.year, series: a.series, category: a.category, medium: a.medium, dimensions: a.dimensions,
    description_html: p(a.description), images: a.images, featured: !!a.featured, status: a.status || "available", in_shop: a.in_shop !== false,
    price_mode: "on_request", shipping_note: "Crated and insured shipping within India; international shipping quoted on request.", sort: i,
  })));
  await ifEmpty("gallery_items", seed.galleryExtras.map((g, i) => ({ ...g, sort: 100 + i })));

  await bySlug("research_projects", seed.research.map((r) => ({
    slug: r.slug, title: r.title, subject: r.subject, abstract: r.abstract, question: r.question,
    background_html: p(r.background), methodology_html: p(r.methodology), materials: r.materials,
    observations_html: p(r.observations), future_html: p(r.future), evidence: r.evidence, stage: "ongoing",
    images: r.image ? [{ url: r.image, alt: r.title, caption: "" }] : [], status: "published",
  })));
  await bySlug("materials_encyclopedia", seed.encyclopedia);
  await bySlug("concepts", seed.concepts.map((c, i) => ({ ...c, sort: i, status: "published" })));
  await bySlug("posts", seed.posts.map((x) => ({ ...x, status: "published", publish_at: new Date(`${x.publish_at}T09:00:00+05:30`).toISOString() })));
  await bySlug("workshops", seed.workshops.map((w) => ({ ...w, status: "published" })));
  await ifEmpty("faqs", seed.faqList.map((f, i) => ({ ...f, sort: i })));
  await bySlug("membership_plans", seed.membershipPlans);
  await bySlug("projects", seed.projectsSeed);
  console.log("Done. Prices for consultancy services are placeholders: set real ones in Admin → Consultancy services.");
}
main();
