import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { CartProvider } from "@/components/Cart";
import { hasDb } from "@/lib/env";
import { getSettings } from "@/lib/data";

export default async function SiteLayout({ children }: { children: React.ReactNode }) {
  const { announcement } = await getSettings();
  return (
    <CartProvider>
      <a className="skip" href="#main">Skip to content</a>
      {!hasDb() && <div className="demo-bar">Preview mode: showing starting content. Bookings, payments and forms switch on once the database and Razorpay are connected.</div>}
      {announcement && <div className="announce">{announcement}</div>}
      <Header />
      <main id="main">{children}</main>
      <Footer />
    </CartProvider>
  );
}
