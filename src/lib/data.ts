import "server-only";
import { cache } from "react";
import * as seed from "@/content/seed";
import { hasDb } from "./env";
import { supabasePublic } from "./supabase/server";

/**
 * Read layer for public pages. With a database connected, content comes from Supabase
 * (and is edited in /admin). Without one, the site runs on the starting content in content/seed.ts.
 */

export type Service = {
  id: string; slug: string; name: string; summary: string; description_html?: string | null; topics: string[];
  audience: string; duration_min: number; modes: string[]; price_inr: number; requires_quote?: boolean; category: string;
};
export type Category = { slug: string; name: string; intro: string; services: Service[] };
export type Artwork = {
  id: string; slug: string; title: string; artist: string; year: number | null; series: string; category: string;
  medium: string; materials?: string | null; dimensions: string; description_html: string; concept_html?: string | null;
  edition?: string | null; price_inr: number | null; price_mode: "show" | "on_request" | "hidden"; status: string;
  images: seed.Img[]; shipping_note?: string | null; certificate: boolean; featured: boolean; in_shop: boolean;
};
export type Post = { slug: string; title: string; excerpt: string; body_html: string; cover_url: string | null; category: string; tags: string[]; publish_at: string };
export type Evidence = "hypothesis" | "preliminary" | "verified";
export type ResearchProject = {
  slug: string; title: string; subject: string; abstract: string; question: string; background_html: string; methodology_html: string;
  materials: string; process_html?: string; observations_html: string; results_html?: string; future_html: string; references_html?: string;
  evidence: Evidence; stage: string; images: seed.Img[]; notes: { title: string; body_html: string; evidence: Evidence; noted_on: string }[];
};

const p = (t: string) => (t ? `<p>${t}</p>` : "");

export const getSettings = cache(async () => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("site_settings").select("data").eq("id", 1).maybeSingle();
    if (data?.data && Object.keys(data.data).length) return { ...seed.settings, ...(data.data as object) } as typeof seed.settings;
  }
  return seed.settings;
});

export const getCategories = cache(async (): Promise<Category[]> => {
  if (hasDb()) {
    const db = supabasePublic();
    const [{ data: cats }, { data: svcs }] = await Promise.all([
      db.from("service_categories").select("*").eq("active", true).order("sort"),
      db.from("services").select("*, service_categories(slug)").eq("active", true).order("sort"),
    ]);
    return (cats || []).map((c) => ({
      slug: c.slug, name: c.name, intro: c.intro || "",
      services: (svcs || []).filter((s) => s.category_id === c.id).map((s) => ({ ...s, summary: s.summary || "", audience: s.audience || "", category: c.slug })),
    }));
  }
  return seed.serviceCategories.map((c) => ({
    ...c,
    services: seed.services.filter((s) => s.category === c.slug).map((s) => ({ ...s, id: s.slug })),
  }));
});

export const getService = cache(async (slug: string) => {
  for (const c of await getCategories()) {
    const s = c.services.find((x) => x.slug === slug);
    if (s) return { service: s, category: c };
  }
  return null;
});

const seedArt = (a: (typeof seed.artworks)[number]): Artwork => ({
  id: a.slug, slug: a.slug, title: a.title, artist: "Souvik Saha", year: a.year, series: a.series, category: a.category, medium: a.medium,
  dimensions: a.dimensions, description_html: p(a.description), price_inr: null, price_mode: "on_request",
  status: a.status || "available", images: a.images, certificate: true, featured: !!a.featured, in_shop: a.in_shop !== false,
  shipping_note: "Crated and insured shipping within India; international shipping quoted on request.",
});

export const getArtworks = cache(async (): Promise<Artwork[]> => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("artworks").select("*").eq("published", true).order("sort").order("year", { ascending: false });
    return (data || []) as Artwork[];
  }
  return seed.artworks.map(seedArt);
});
export const getArtwork = cache(async (slug: string) => (await getArtworks()).find((a) => a.slug === slug) || null);

export const getPosts = cache(async (): Promise<Post[]> => {
  if (hasDb()) {
    const now = new Date().toISOString();
    const { data } = await supabasePublic().from("posts").select("*").in("status", ["published", "scheduled"]).lte("publish_at", now).order("publish_at", { ascending: false });
    return (data || []) as Post[];
  }
  return [...seed.posts].sort((a, b) => b.publish_at.localeCompare(a.publish_at));
});
export const getPost = cache(async (slug: string) => (await getPosts()).find((x) => x.slug === slug) || null);

export const getResearch = cache(async (): Promise<ResearchProject[]> => {
  if (hasDb()) {
    const now = new Date().toISOString();
    const { data } = await supabasePublic().from("research_projects").select("*, research_notes(*)").in("status", ["published", "scheduled"]).lte("publish_at", now).order("publish_at", { ascending: false });
    return (data || []).map((r) => ({ ...r, notes: (r.research_notes || []).filter((n: { published: boolean }) => n.published) })) as ResearchProject[];
  }
  return seed.research.map((r) => ({
    slug: r.slug, title: r.title, subject: r.subject, abstract: r.abstract, question: r.question,
    background_html: p(r.background), methodology_html: p(r.methodology), materials: r.materials,
    observations_html: p(r.observations), future_html: p(r.future), evidence: r.evidence, stage: "ongoing",
    images: r.image ? [{ url: r.image, alt: r.title }] : [], notes: [],
  }));
});
export const getResearchProject = cache(async (slug: string) => (await getResearch()).find((r) => r.slug === slug) || null);

export const getConcepts = cache(async () => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("concepts").select("*").eq("status", "published").order("sort");
    return (data || []) as typeof seed.concepts;
  }
  return seed.concepts;
});

export type GalleryItem = { title: string; category: string; year?: number | null; medium?: string; dimensions?: string; caption?: string; media_url: string; video_url?: string | null; href?: string };
export const getGallery = cache(async (): Promise<GalleryItem[]> => {
  const works = (await getArtworks()).map((a) => ({
    title: a.title, category: a.category, year: a.year, medium: a.medium, dimensions: a.dimensions,
    caption: (a.description_html || "").replace(/<[^>]+>/g, ""), media_url: a.images[0]?.url, href: `/collection/${a.slug}`,
  }));
  if (hasDb()) {
    const { data } = await supabasePublic().from("gallery_items").select("*").eq("published", true).order("sort");
    return [...works, ...((data || []) as GalleryItem[])];
  }
  return [...works, ...seed.galleryExtras];
});

export const getHistory = cache(async () => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("history_entries").select("*").eq("published", true).order("sort").order("year");
    if (data?.length) return data as typeof seed.history;
  }
  return seed.history;
});

export const getCv = cache(async () => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("cv_entries").select("*").eq("published", true).order("sort");
    if (data?.length) return data as typeof seed.cv;
  }
  return seed.cv;
});

export type Workshop = { slug: string; title: string; kind: string; summary: string; group_size?: string; starts_at?: string | null; ends_at?: string | null; location?: string | null; mode?: string; capacity?: number; price_inr?: number; id?: string; seats_left?: number };
export const getWorkshops = cache(async (): Promise<Workshop[]> => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("workshops").select("*").eq("status", "published").order("starts_at", { nullsFirst: false });
    if (data?.length) return data as Workshop[];
  }
  return seed.workshops;
});

export const getEncyclopedia = cache(async () => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("materials_encyclopedia").select("*").eq("published", true).order("name");
    if (data?.length) return data as typeof seed.encyclopedia;
  }
  return seed.encyclopedia;
});

export type MaterialPrice = { category: string; name: string; unit: string; base_price_inr: number | null; min_qty: number | null; complexity: Record<string, number | null>; quote_only: boolean; lead_time_days: number | null };
export const getMaterialPricing = cache(async (): Promise<MaterialPrice[]> => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("material_pricing").select("*").eq("active", true).order("sort");
    return (data || []) as MaterialPrice[];
  }
  return [];
});

export const getBookingConfig = cache(async () => {
  if (hasDb()) {
    const db = supabasePublic();
    const [{ data: s }, { data: rules }, { data: overrides }] = await Promise.all([
      db.from("booking_settings").select("*").eq("id", 1).single(),
      db.from("availability_rules").select("*"),
      db.from("availability_overrides").select("*").gte("date", new Date().toISOString().slice(0, 10)),
    ]);
    return { settings: { ...seed.bookingDefaults, ...s }, rules: rules || [], overrides: overrides || [] };
  }
  return { settings: seed.bookingDefaults, rules: seed.availabilityRules, overrides: [] as { date: string; closed: boolean }[] };
});

export type Block = { title: string; body_html: string };
/** Editable page text (Admin → Page text), falling back to the starting text. */
export const getBlocks = cache(async (page: string): Promise<Record<string, Block>> => {
  const out: Record<string, Block> = Object.fromEntries(seed.pageBlocks.filter((b) => b.page === page).map((b) => [b.key, b]));
  if (hasDb()) {
    const { data } = await supabasePublic().from("page_blocks").select("key,title,body_html").eq("page", page).eq("published", true);
    for (const b of data || []) out[b.key] = { title: b.title || "", body_html: b.body_html || "" };
  }
  return out;
});
/** Plain text from editor HTML (for ledes and quotes). */
export const plain = (html?: string) => (html || "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/&amp;/g, "&").replace(/\s+/g, " ").trim();
/** Subheading + paragraph pairs from editor HTML. */
export const pairs = (html?: string) => [...(html || "").matchAll(/<h3[^>]*>([\s\S]*?)<\/h3>\s*<p[^>]*>([\s\S]*?)<\/p>/g)].map((m) => [plain(m[1]), plain(m[2])] as [string, string]);
/** List items from editor HTML. */
export const items = (html?: string) => [...(html || "").matchAll(/<li[^>]*>([\s\S]*?)<\/li>/g)].map((m) => plain(m[1]));

// ---------------------------------------------------------------- Fresh build additions
export type Faq = { topic: string; question: string; answer_html: string };
export const getFaqs = cache(async (): Promise<Faq[]> => {
  if (hasDb()) {
    const { data, error } = await supabasePublic().from("faqs").select("topic,question,answer_html").eq("published", true).order("sort");
    if (!error && data?.length) return data as Faq[];
  }
  return seed.faqList;
});

export type Project = { slug: string; title: string; kind: string | null; partners: string | null; year: number | null; summary: string | null; body_html?: string | null; image_url?: string | null };
export const getProjects = cache(async (): Promise<Project[]> => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("projects").select("*").eq("published", true).order("year", { ascending: false });
    if (data?.length) return data as Project[];
  }
  return [...seed.projectsSeed].sort((a, b) => (b.year || 0) - (a.year || 0));
});

export type Publication = { id?: string; title: string; kind: string | null; year: number | null; summary: string | null; file_url: string | null };
export const getPublications = cache(async (): Promise<Publication[]> => {
  if (hasDb()) {
    const { data } = await supabasePublic().from("publications").select("id,title,kind,year,summary,file_url").eq("published", true).order("year", { ascending: false });
    return (data || []) as Publication[];
  }
  return [];
});

export type Plan = { slug: string; name: string; audience: string | null; price_inr_year: number | null; benefits: string[]; active: boolean };
export const getPlans = cache(async (): Promise<Plan[]> => {
  if (hasDb()) {
    // Plans are readable by the public only once active; before that, show the prepared outline.
    const { data } = await supabasePublic().from("membership_plans").select("*");
    if (data?.length) return data as Plan[];
  }
  return seed.membershipPlans as Plan[];
});
