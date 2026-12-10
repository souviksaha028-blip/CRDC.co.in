"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import type { NavItem } from "@/lib/nav";
import { Wordmark } from "./Brand";
import { useCart } from "./Cart";
import { useAccount } from "./Account";

/** Site header. Navigation comes from Admin → Settings → Navigation. Over the homepage opening it is transparent until the visitor scrolls. */
export default function Header({ nav }: { nav: NavItem[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [top, setTop] = useState(true);
  const { items } = useCart();
  const acct = useAccount();
  const home = path === "/";
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  useEffect(() => {
    const on = () => setTop(window.scrollY < 40);
    on();
    window.addEventListener("scroll", on, { passive: true });
    return () => window.removeEventListener("scroll", on);
  }, []);
  const isOn = (href?: string, kids?: { href: string }[]) =>
    (href && path.startsWith(href)) || kids?.some((k) => path === k.href || path.startsWith(k.href + "/"));
  const over = home && top && !open;
  return (
    <header className={`hdr ${over ? "over" : ""}`}>
      <div className="wrap hdr-in">
        <Link href="/" className="brand" aria-label="CRDC home"><Wordmark /></Link>
        <nav aria-label="Main">
          <ul className="nav">
            {nav.map((n) => (
              <li key={n.label}>
                {n.href ? (
                  <Link className={`nav-a ${isOn(n.href) ? "on" : ""}`} href={n.href}>{n.label}</Link>
                ) : (
                  <>
                    <button className={`nav-a ${isOn(undefined, n.children) ? "on" : ""}`} aria-haspopup="true">{n.label}</button>
                    <div className="menu">
                      {(n.children || []).map((c) => (
                        <Link key={c.href} href={c.href}><b>{c.label}</b>{c.note && <span>{c.note}</span>}</Link>
                      ))}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="hdr-actions">
          {acct.staff && <Link className="hdr-link" href="/admin">Admin</Link>}
          {acct.ready && (acct.user
            ? <Link className="hdr-link" href="/account">{acct.user.name ? acct.user.name.split(" ")[0] : "Account"}</Link>
            : <Link className="hdr-link" href="/account/login">Sign in</Link>)}
          {items.length > 0 && <Link className="hdr-link" href="/cart">Cart ({items.length})</Link>}
          <Link className="btn" href="/consultancy">Book a consultation</Link>
          <button className="burger" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
            <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">{open ? <path d="M3 1l14 12M17 1L3 13" stroke="currentColor" strokeWidth="1.6" /> : <path d="M0 1h20M0 7h20M0 13h20" stroke="currentColor" strokeWidth="1.6" />}</svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="drawer" id="drawer">
          {nav.map((n) => n.href ? (
            <Link key={n.label} href={n.href}>{n.label}</Link>
          ) : (
            <div key={n.label}><h4 className="caps">{n.label}</h4>{(n.children || []).map((c) => <Link key={c.href} href={c.href}>{c.label}</Link>)}</div>
          ))}
          <div><h4 className="caps">Account</h4>{acct.user ? <Link href="/account">Your account</Link> : <Link href="/account/login">Sign in or create an account</Link>}{acct.staff && <Link href="/admin">Admin dashboard</Link>}{items.length > 0 && <Link href="/cart">Cart ({items.length})</Link>}</div>
          <Link className="btn" href="/consultancy">Book a consultation</Link>
        </div>
      )}
    </header>
  );
}
