import { NextResponse, type NextRequest } from "next/server";
import { supabaseUser } from "@/lib/supabase/server";

/** Completes email confirmation, sign-in links and password resets for visitors. */
export async function GET(req: NextRequest) {
  const code = req.nextUrl.searchParams.get("code");
  const next = req.nextUrl.searchParams.get("next") || "/account";
  const safe = next.startsWith("/") && !next.startsWith("//") ? next : "/account";
  if (code) {
    const { error } = await (await supabaseUser()).auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(safe, req.url));
  }
  return NextResponse.redirect(new URL("/account/login?error=link", req.url));
}
