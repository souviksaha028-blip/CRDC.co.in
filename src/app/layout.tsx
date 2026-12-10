import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { Tiro_Bangla, Instrument_Sans } from "next/font/google";
import localFont from "next/font/local";
import { getSettings } from "@/lib/data";
import { env } from "@/lib/env";
import "./globals.css";

const display = Tiro_Bangla({ subsets: ["latin"], weight: "400", style: ["normal", "italic"], variable: "--font-display", display: "swap" });
// CRDC's own calligraphic face (Kutila / Uchen study) for large headings. Missing symbols fall back to Tiro Bangla.
const callig = localFont({ src: "./fonts/KutilaUchenCalligraphic-Regular.woff2", variable: "--font-callig", display: "swap", weight: "400" });
const text = Instrument_Sans({ subsets: ["latin"], variable: "--font-text", display: "swap" });

export async function generateMetadata(): Promise<Metadata> {
  const s = await getSettings();
  return {
    metadataBase: new URL(env.siteUrl),
    title: { default: s.seo.title, template: "%s · CRDC" },
    description: s.seo.description,
    openGraph: { type: "website", siteName: "CRDC", images: ["/media/works/strata-of-becoming.webp"] },
    icons: { icon: "/icon.svg" },
  };
}
export const viewport: Viewport = { themeColor: "#0f1530", width: "device-width", initialScale: 1 };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const plausible = process.env.NEXT_PUBLIC_PLAUSIBLE_DOMAIN;
  const { theme, heading_font } = await getSettings();
  // Brand colours chosen in Admin → Settings become CSS variables for the whole site.
  const vars = Object.entries(theme || {}).filter(([k, v]) => /^[a-z]+$/.test(k) && /^#[0-9a-f]{3,8}$/i.test(v)).map(([k, v]) => `--${k}:${v}`).join(";");
  return (
    <html lang="en" data-heading={heading_font === "tiro" ? "tiro" : "kutila"} className={`${display.variable} ${callig.variable} ${text.variable}`} style={vars ? (Object.fromEntries(vars.split(";").map((d) => d.split(":"))) as React.CSSProperties) : undefined}>
      <body>
        {children}
        {plausible && <Script defer data-domain={plausible} src="https://plausible.io/js/script.js" strategy="afterInteractive" />}
      </body>
    </html>
  );
}
