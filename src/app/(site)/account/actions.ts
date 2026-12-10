"use server";
import { redirect } from "next/navigation";
import { supabaseUser } from "@/lib/supabase/server";
export async function signOutVisitor() {
  await (await supabaseUser()).auth.signOut();
  redirect("/");
}
