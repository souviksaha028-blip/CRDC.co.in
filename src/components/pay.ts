"use client";
/** Loads Razorpay Checkout and resolves only after the server has verified the payment signature. */
type Order = { orderId: string; amount: number; currency: string; keyId: string; prefill?: Record<string, string>; description?: string; ref: string };
declare global { interface Window { Razorpay?: new (o: object) => { open: () => void; on: (e: string, cb: (r: { error?: { description?: string } }) => void) => void } } }

function loadScript() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load the payment window. Check your connection and try again."));
    document.body.appendChild(s);
  });
}

export async function payWithRazorpay(o: Order): Promise<{ ok: true } | { ok: false; error: string }> {
  await loadScript();
  return new Promise((resolve) => {
    const rz = new window.Razorpay!({
      key: o.keyId, order_id: o.orderId, amount: o.amount, currency: o.currency, name: "CRDC", description: o.description,
      prefill: o.prefill, theme: { color: "#0f1530" }, notes: { ref: o.ref },
      handler: async (resp: Record<string, string>) => {
        const r = await fetch("/api/payments/verify", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(resp) });
        const j = await r.json().catch(() => ({}));
        resolve(r.ok ? { ok: true } : { ok: false, error: j.error || "Payment could not be verified." });
      },
      modal: { ondismiss: () => resolve({ ok: false, error: "Payment window closed. Nothing was charged." }) },
    });
    rz.on("payment.failed", (r) => resolve({ ok: false, error: r.error?.description || "The payment failed. Nothing was charged." }));
    rz.open();
  });
}

/** Upload files to the private bucket via one-time signed URLs. Returns storage paths. */
export async function uploadFiles(files: File[]): Promise<string[]> {
  const out: string[] = [];
  for (const f of files.slice(0, 8)) {
    const r = await fetch("/api/uploads", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ name: f.name, type: f.type, size: f.size }) });
    const j = await r.json();
    if (!r.ok) throw new Error(j.error || "Upload failed");
    const put = await fetch(j.signedUrl, { method: "PUT", headers: { "content-type": f.type }, body: f });
    if (!put.ok) throw new Error(`Could not upload ${f.name}`);
    out.push(j.path);
  }
  return out;
}
