import MaterialConfigurator from "@/components/MaterialConfigurator";
import { PageHead } from "@/components/ui";
import { materialCategories } from "@/content/seed";
import { getMaterialPricing } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Custom art materials", description: "Request custom natural pigments, dyes, marble colouring materials, surface preparations and experimental media developed by the CRDC laboratory." };

export default async function Materials() {
  const pricing = await getMaterialPricing();
  return (
    <>
      <PageHead title="Custom material development" lede="Pigments, dyes, marble colourants, grounds, textures and experimental media developed in the CRDC laboratory for your work. Describe what you need; standard items show an indicative estimate, and anything requiring research is always quoted individually." />
      <section className="band tight" style={{ paddingTop: 0 }}><div className="wrap"><MaterialConfigurator categories={materialCategories} pricing={pricing} /></div></section>
    </>
  );
}
