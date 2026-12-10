import { requireStaff, atLeast } from "@/lib/admin/auth";
import { supabaseUser } from "@/lib/supabase/server";
import MediaLibrary from "@/components/admin/MediaLibrary";

export default async function Media() {
  const staff = await requireStaff("viewer");
  const { data } = await (await supabaseUser()).from("media").select("*").order("created_at", { ascending: false }).limit(300);
  return (
    <div className="adm-page">
      <header className="adm-head"><h1>Media library</h1><p>Photographs, videos and PDFs used across the site. Upload full resolution: the site makes smaller copies for each screen automatically.</p></header>
      <MediaLibrary items={data || []} canUpload={atLeast(staff, "editor")} />
    </div>
  );
}
