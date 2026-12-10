import GalleryView from "@/components/GalleryView";
import { PageHead } from "@/components/ui";
import { getGallery } from "@/lib/data";

export const revalidate = 300;
export const metadata = { title: "Gallery and archive", description: "Paintings, marble reliefs, sculpture, drawings, material experiments and process documentation from CRDC." };

export default async function Gallery() {
  const items = await getGallery();
  return (
    <>
      <PageHead title="Gallery and archive" lede="Works, experiments and process, shown at full resolution. Select any image to view it full screen." />
      <section className="band tight" style={{ paddingTop: 0 }}><div className="wrap"><GalleryView items={items} /></div></section>
    </>
  );
}
