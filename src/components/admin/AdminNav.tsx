"use client";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";

type G = { title: string; items: { href: string; label: string }[] };
export default function AdminNav({ groups }: { groups: G[] }) {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  return (
    <>
      <button className="adm-navtoggle" aria-expanded={open} onClick={() => setOpen(!open)}>{open ? "Close menu" : "Menu"}</button>
      <nav className={`adm-nav ${open ? "open" : ""}`} aria-label="Administration">
        {groups.map((g) => (
          <div key={g.title || "top"}>
            {g.title && <h2>{g.title}</h2>}
            {g.items.map((i) => {
              const on = i.href === "/admin" ? path === "/admin" : path.startsWith(i.href);
              return <Link key={i.href} href={i.href} aria-current={on ? "page" : undefined} onClick={() => setOpen(false)}>{i.label}</Link>;
            })}
          </div>
        ))}
      </nav>
    </>
  );
}
