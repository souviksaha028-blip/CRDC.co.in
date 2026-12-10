import { Folio, PageHead } from "@/components/ui";
import MembershipInterest from "@/components/MembershipInterest";
import { getPlans } from "@/lib/data";
import { inr } from "@/lib/format";

export const revalidate = 300;
export const metadata = { title: "Membership", description: "CRDC membership for students, researchers and professionals." };

export default async function Membership() {
  const plans = await getPlans();
  const open = plans.some((p) => p.active);
  return (
    <>
      <PageHead title="Membership" lede={open ? "Join CRDC as a student, researcher or professional." : "Membership is being prepared. Leave your name and we will write to you when it opens. There is nothing to pay now."} crumbs={[["CRDC", "/"], ["Learn", "/education"]]} />
      <section className="band flush-top">
        <div className="wrap">
          <Folio n={1} label="Plans">
            <div className="grid3">
              {plans.map((p, i) => (
                <article key={p.slug} className="plan">
                  <span className="numeral">{["I", "II", "III", "IV"][i]}</span>
                  <h3 style={{ margin: 0 }}>{p.name}</h3>
                  <ul className="topics" style={{ display: "grid", margin: 0 }}>{p.benefits.map((b) => <li key={b}>{b}</li>)}</ul>
                  <p className="small muted" style={{ margin: 0 }}>{p.active && p.price_inr_year ? `${inr(p.price_inr_year)} a year` : "Fee to be announced"}</p>
                </article>
              ))}
            </div>
          </Folio>
        </div>
      </section>
      <section className="band marble">
        <div className="wrap">
          <Folio n={2} label="Register interest">
            <div className="split">
              <div><h2 className="hang">Hear first</h2><p className="muted">We only use your details to tell you when membership opens.</p></div>
              <MembershipInterest plans={plans.map((p) => ({ slug: p.slug, name: p.name }))} />
            </div>
          </Folio>
        </div>
      </section>
    </>
  );
}
