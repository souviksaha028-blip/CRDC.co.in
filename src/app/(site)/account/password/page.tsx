import { PageHead } from "@/components/ui";
import NewPassword from "@/components/NewPassword";
export const metadata = { title: "Set a new password", robots: { index: false } };
export default function Page() {
  return (
    <>
      <PageHead title="Set a new password" />
      <section className="band tight"><div className="wrap"><div className="panel" style={{ maxWidth: 520 }}><NewPassword /></div></div></section>
    </>
  );
}
