import { Seal } from "@/components/Brand";
import { hasDb } from "@/lib/env";
import { getStaff } from "@/lib/admin/auth";
import { redirect } from "next/navigation";
import LoginForm from "@/components/admin/LoginForm";

export default async function Login({ searchParams }: { searchParams: Promise<{ next?: string; error?: string }> }) {
  const sp = await searchParams;
  if (await getStaff()) redirect("/admin");
  return (
    <div className="adm-login">
      <div className="adm-login-card">
        <Seal className="adm-seal" />
        <h1>CRDC administration</h1>
        {!hasDb() ? (
          <p className="adm-note">The database is not connected yet, so there is nothing to sign in to. Follow <b>docs/SETUP.md</b> to create the Supabase project and add its keys; this page then becomes the sign-in for you and your staff.</p>
        ) : (
          <>
            {sp.error && <p className="adm-err">That sign-in link has expired or was already used. Request a new one.</p>}
            <LoginForm next={sp.next?.startsWith("/admin") ? sp.next : "/admin"} />
          </>
        )}
        <p className="adm-small"><a href="/">← Back to the website</a></p>
      </div>
    </div>
  );
}
