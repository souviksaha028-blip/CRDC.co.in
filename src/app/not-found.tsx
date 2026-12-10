import Link from "next/link";
export default function NotFound() {
  return (
    <main style={{ minHeight: "70vh", display: "grid", placeItems: "center", padding: 24, textAlign: "center" }}>
      <div><p className="epigraph" style={{ margin: "0 auto 24px" }}>“Meaning appears through disappearance.”</p><h1 className="hang">This page is not in the archive</h1><Link className="btn" href="/">Return to CRDC</Link></div>
    </main>
  );
}
