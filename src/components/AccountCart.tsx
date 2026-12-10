"use client";
import Link from "next/link";
import { useCart } from "./Cart";
import { inr } from "@/lib/format";
export default function AccountCart() {
  const { items, remove } = useCart();
  if (!items.length) return <p className="muted">Your cart is empty. <Link href="/collection">See artworks available to acquire</Link>.</p>;
  return (
    <>
      <ul className="acct-list">{items.map((i) => <li key={i.slug}><span><Link href={`/collection/${i.slug}`}>{i.title}</Link><br /><button className="linkbtn" onClick={() => remove(i.slug)}>Remove</button></span><span>{inr(i.price_inr)}</span></li>)}</ul>
      <Link className="btn" href="/cart" style={{ marginTop: 16 }}>Go to checkout</Link>
    </>
  );
}
