import Link from "next/link";
import { getSettings } from "@/lib/data";
import { NAV, type NavItem } from "@/lib/nav";
import { Wordmark } from "./Brand";
import Newsletter from "./Newsletter";

export default async function Footer() {
  const s = await getSettings();
  const nav = ((s as { nav?: NavItem[] }).nav?.length ? (s as { nav: NavItem[] }).nav : NAV);
  const groups = nav.filter((n) => n.children?.length).slice(0, 3);
  const singles = nav.filter((n) => n.href);
  return (
    <footer className="ftr on-dark">
      <div className="wrap band tight">
        <div className="ftr-grid">
          <div>
            <Wordmark className="mark" />
            <p className="dedication">In memory of Subhas Saha, whose wish for something lasting began this institution.</p>
            <Newsletter />
          </div>
          {groups.map((g) => (
            <div key={g.label}><h4>{g.label}</h4><ul>{g.children!.map((c) => <li key={c.href}><Link href={c.href}>{c.label}</Link></li>)}</ul></div>
          ))}
          <div>
            <h4>Contact</h4>
            <ul>
              <li><a href={`mailto:${s.email}`}>{s.email}</a></li>
              {s.phone && <li><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></li>}
              {s.location && <li>{s.location}</li>}
              {singles.map((n) => <li key={n.href}><Link href={n.href!}>{n.label}</Link></li>)}
              <li><Link href="/contact">Write to us</Link></li>
            </ul>
          </div>
        </div>
        <div className="ftr-base">
          <span>© {new Date().getFullYear()} CRDC. Artworks © Souvik Saha.</span>
          <span className="row"><Link href="/policies/privacy">Privacy</Link><Link href="/policies/terms">Terms</Link><Link href="/policies/refunds">Refunds and cancellation</Link><Link href="/policies/shipping">Shipping</Link><Link href="/account">Your account</Link><Link href="/admin">Admin</Link></span>
        </div>
      </div>
    </footer>
  );
}
