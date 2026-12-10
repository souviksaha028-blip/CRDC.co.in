import CartView from "@/components/CartView";
import { PageHead } from "@/components/ui";
import { hasDb, hasPayments } from "@/lib/env";

export const metadata = { title: "Cart", robots: { index: false } };
export default function Cart() {
  return (
    <>
      <PageHead title="Your selection" lede="Prices include crating and insured shipping within India. International shipping and customs are quoted before dispatch." />
      <section className="band tight" style={{ paddingTop: 0 }}><div className="wrap"><CartView live={hasDb() && hasPayments()} /></div></section>
    </>
  );
}
