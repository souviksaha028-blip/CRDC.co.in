import Link from "next/link";
import { getSettings } from "@/lib/data";
import { Wordmark } from "./Brand";
import Newsletter from "./Newsletter";

export default async function Footer() {
  const s = await getSettings();
  return (
    <footer className="ftr on-dark">
      <div className="wrap band tight">
        <div className="ftr-grid">
          <div>
            <Wordmark className="mark" />
            <p className="dedication">In memory of Subhas Saha, whose wish for something lasting began this institution.</p>
            <Newsletter />
          </div>
          <div><h4>Institution</h4><ul><li><Link href="/about">About CRDC</Link></li><li><Link href="/founder">Founder</Link></li><li><Link href="/concepts">Concepts</Link></li><li><Link href="/collaborate">Collaborate</Link></li></ul></div>
          <div><h4>Collection</h4><ul><li><Link href="/gallery">Gallery</Link></li><li><Link href="/collection">Acquire artwork</Link></li><li><Link href="/commission">Commission</Link></li></ul></div>
          <div><h4>Laboratory</h4><ul><li><Link href="/laboratory">Research</Link></li><li><Link href="/laboratory/encyclopedia">Encyclopedia</Link></li><li><Link href="/materials">Custom materials</Link></li><li><Link href="/education">Education</Link></li></ul></div>
          <div><h4>Contact</h4><ul><li><a href={`mailto:${s.email}`}>{s.email}</a></li><li><a href={`tel:${s.phone.replace(/\s/g, "")}`}>{s.phone}</a></li><li>{s.location}</li><li><Link href="/contact">Write to us</Link></li></ul></div>
        </div>
        <div className="ftr-base">
          <span>© {new Date().getFullYear()} CRDC. Artworks © Souvik Saha.</span>
          <span className="row" style={{ gap: 18 }}><Link href="/policies/privacy">Privacy</Link><Link href="/policies/terms">Terms</Link><Link href="/policies/refunds">Refunds and cancellation</Link><Link href="/policies/shipping">Shipping</Link><Link href="/admin">Admin</Link></span>
        </div>
      </div>
    </footer>
  );
}
