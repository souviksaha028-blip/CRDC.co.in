import Link from "next/link";
import { redirect } from "next/navigation";
import { PageHead } from "@/components/ui";
import AccountAuth from "@/components/AccountAuth";
import { hasDb } from "@/lib/env";
import { supabaseUser } from "@/lib/supabase/server";

export const metadata = { title: "Sign in", robots: { index: false } };

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string; mode?: string }> }) {
  const sp = await searchParams;
  const next = sp.next?.startsWith("/") && !sp.next.startsWith("//") ? sp.next : "/account";
  if (hasDb()) {
    const { data } = await (await supabaseUser()).auth.getUser();
    if (data.user) redirect(next);
  }
  return (
    <>
      <PageHead title="Your CRDC account" lede="Keep your consultations, orders, commissions and collaboration requests in one place." />
      <section className="band tight">
        <div className="wrap split">
          <div className="panel">
            {!hasDb() ? (
              <p>Accounts open once the CRDC database is connected. Until then you can still browse, add artworks to your cart and send enquiries without an account.</p>
            ) : (
              <>
                {sp.error && <p className="notice err" role="alert">That link has expired or was already used. Please request a new one.</p>}
                <AccountAuth next={next} initialMode={sp.mode === "signup" ? "signup" : "signin"} />
              </>
            )}
          </div>
          <div className="prose">
            <h2 className="hang">With an account you can</h2>
            <ul>
              <li>see your upcoming consultations and their meeting links</li>
              <li>follow your artwork orders and shipping</li>
              <li>keep track of commission, material and collaboration requests</li>
              <li>check out faster, with your details filled in</li>
            </ul>
            <p className="muted small">You do not need an account to book or buy. Studio staff sign in at <Link href="/admin/login">the admin sign-in</Link>.</p>
          </div>
        </div>
      </section>
    </>
  );
}
