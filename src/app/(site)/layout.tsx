import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/Cart";
import { hasDb } from "@/lib/env";
import { getSettings } from "@/lib/data";
import { NAV, type NavItem } from "@/lib/nav";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const s = await getSettings();
  const nav = (s as { nav?: NavItem[] }).nav;
  return (
    <CartProvider>
      <a className="skip" href="#main">Skip to content</a>
      {!hasDb() && <div className="demo-bar">Preview mode: showing starting content. Bookings, payments and forms switch on once the database and Razorpay are connected.</div>}
      {s.announcement && <div className="announce">{s.announcement}</div>}
      <Header nav={nav?.length ? nav : NAV} />
      <main id="main">{children}</main>
      <Footer />
    </CartProvider>
  );
}
