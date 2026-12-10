import type { MetadataRoute } from "next";
import { env } from "@/lib/env";
export default function robots(): MetadataRoute.Robots {
  return { rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/account", "/auth", "/api", "/booking", "/order", "/quote", "/cart"] }], sitemap: `${env.siteUrl}/sitemap.xml` };
}
