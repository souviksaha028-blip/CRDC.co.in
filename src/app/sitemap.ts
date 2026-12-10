import type { MetadataRoute } from "next";
import { getArtworks, getCategories, getPosts, getResearch } from "@/lib/data";
import { env } from "@/lib/env";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const u = (p: string) => env.siteUrl + p;
  const fixed = ["", "/about", "/founder", "/concepts", "/gallery", "/collection", "/commission", "/laboratory", "/laboratory/encyclopedia", "/materials", "/consultancy", "/education", "/collaborate", "/journal", "/contact", "/faq", "/archive", "/library", "/membership", "/policies/privacy", "/policies/terms", "/policies/refunds", "/policies/shipping"].map((p) => ({ url: u(p) }));
  const [works, cats, posts, research] = await Promise.all([getArtworks(), getCategories(), getPosts(), getResearch()]);
  return [...fixed,
    ...works.map((w) => ({ url: u(`/collection/${w.slug}`) })),
    ...cats.flatMap((c) => c.services.map((s) => ({ url: u(`/consultancy/${s.slug}`) }))),
    ...posts.map((p) => ({ url: u(`/journal/${p.slug}`), lastModified: p.publish_at })),
    ...research.map((r) => ({ url: u(`/laboratory/${r.slug}`) })),
  ];
}
