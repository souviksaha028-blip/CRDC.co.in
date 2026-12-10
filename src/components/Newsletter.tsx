"use client";
import { useState } from "react";
export default function Newsletter() {
  const [msg, setMsg] = useState("");
  return (
    <form className="row" style={{ marginTop: 20, maxWidth: 420 }} onSubmit={async (e) => {
      e.preventDefault();
      const email = new FormData(e.currentTarget).get("email");
      const r = await fetch("/api/newsletter", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ email }) });
      const j = await r.json().catch(() => ({}));
      setMsg(r.ok ? "Thank you. You'll receive letters from the studio." : j.error || "Please try again.");
    }}>
      <label className="field" style={{ flex: "1 1 200px", color: "inherit" }}>
        <span>Letters from the studio</span>
        <input name="email" type="email" required placeholder="Your email" style={{ background: "transparent", color: "inherit", borderColor: "#ffffff44" }} />
      </label>
      <button className="btn line" style={{ alignSelf: "end" }}>Subscribe</button>
      {msg && <p className="small" role="status" style={{ flexBasis: "100%", margin: 0 }}>{msg}</p>}
    </form>
  );
}
