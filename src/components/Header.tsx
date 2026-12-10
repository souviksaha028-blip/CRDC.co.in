"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { NAV } from "@/lib/nav";
import { Wordmark } from "./Brand";
import { useCart } from "./Cart";
import { useAccount } from "./Account";

export default function Header({ dark = false }: { dark?: boolean }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const { items } = useCart();
  const acct = useAccount();
  const acctLink = !acct.ready ? null : acct.user ? <Link className="acct-link" href="/account">{acct.user.name ? acct.user.name.split(" ")[0] : "Account"}</Link> : <Link className="acct-link" href="/account/login">Sign in</Link>;
  useEffect(() => setOpen(false), [path]);
  useEffect(() => { document.body.style.overflow = open ? "hidden" : ""; }, [open]);
  const isOn = (href?: string, kids?: { href: string }[]) =>
    (href && path.startsWith(href)) || kids?.some((k) => path === k.href || path.startsWith(k.href + "/"));
  return (
    <header className={`hdr ${dark ? "dark on-dark" : ""}`}>
      <div className="wrap hdr-in">
        <Link href="/" className="brand" aria-label="CRDC home"><Wordmark /></Link>
        <nav aria-label="Main">
          <ul className="nav">
            {NAV.map((n) => (
              <li key={n.label}>
                {n.href ? (
                  <Link className={`nav-a ${isOn(n.href) ? "on" : ""}`} href={n.href}>{n.label}</Link>
                ) : (
                  <>
                    <button className={`nav-a ${isOn(undefined, n.children) ? "on" : ""}`} aria-haspopup="true">{n.label}</button>
                    <div className="menu">
                      {n.children!.map((c) => (
                        <Link key={c.href} href={c.href}><b>{c.label}</b><span>{c.note}</span></Link>
                      ))}
                    </div>
                  </>
                )}
              </li>
            ))}
          </ul>
        </nav>
        <div className="hdr-actions">
          {acct.staff && <Link className="acct-link" href="/admin">Admin</Link>}
          {acctLink}
          {items.length > 0 && <Link className="cart-link" href="/cart">Cart ({items.length})</Link>}
          <Link className="btn" href="/consultancy">Book a consultation</Link>
          <button className="burger" aria-expanded={open} aria-controls="drawer" onClick={() => setOpen(!open)} aria-label={open ? "Close menu" : "Open menu"}>
            <svg width="20" height="14" viewBox="0 0 20 14" aria-hidden="true">{open ? <path d="M3 1l14 12M17 1L3 13" stroke="currentColor" strokeWidth="1.6" /> : <path d="M0 1h20M0 7h20M0 13h20" stroke="currentColor" strokeWidth="1.6" />}</svg>
          </button>
        </div>
      </div>
      {open && (
        <div className="drawer" id="drawer">
          {NAV.map((n) => n.href ? (
            <Link key={n.label} href={n.href}>{n.label}</Link>
          ) : (
            <div key={n.label}><h4>{n.label}</h4>{n.children!.map((c) => <Link key={c.href} href={c.href}>{c.label}</Link>)}</div>
          ))}
          <div><h4>Account</h4>{acct.user ? <Link href="/account">Your account</Link> : <Link href="/account/login">Sign in or create an account</Link>}{acct.staff && <Link href="/admin">Admin dashboard</Link>}{items.length > 0 && <Link href="/cart">Cart ({items.length})</Link>}</div>
          <div style={{ marginTop: 32 }}><Link className="btn" href="/consultancy" style={{ fontFamily: "var(--text)", fontSize: 15 }}>Book a consultation</Link></div>
        </div>
      )}
    </header>
  );
}
