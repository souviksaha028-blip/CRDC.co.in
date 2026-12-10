"use client";
import { useEffect, useState } from "react";
import { supabaseBrowser } from "@/lib/supabase/browser";

export type Acct = { ready: boolean; user: { email: string; name: string } | null; staff: boolean };
const configured = () => Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL && process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY);

/** The signed-in visitor, read in the browser. Only for display and pre-filling forms; the server checks again. */
export function useAccount(): Acct {
  const [a, setA] = useState<Acct>({ ready: !configured(), user: null, staff: false });
  useEffect(() => {
    if (!configured()) return;
    const db = supabaseBrowser();
    const load = async () => {
      const { data: { session } } = await db.auth.getSession();
      const u = session?.user;
      if (!u) return setA({ ready: true, user: null, staff: false });
      const { data: p } = await db.from("profiles").select("full_name, role").eq("id", u.id).maybeSingle();
      setA({ ready: true, user: { email: u.email || "", name: p?.full_name || (u.user_metadata?.full_name as string) || "" }, staff: !!p?.role });
    };
    load();
    const { data: sub } = db.auth.onAuthStateChange(() => { load(); });
    return () => sub.subscription.unsubscribe();
  }, []);
  return a;
}
