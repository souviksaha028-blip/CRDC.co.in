import { notFound } from "next/navigation";
import { PageHead } from "@/components/ui";
import { getBookingConfig, getSettings } from "@/lib/data";

const TITLES: Record<string, string> = { privacy: "Privacy policy", terms: "Terms and conditions", refunds: "Refunds, cancellation and returns" };
export function generateStaticParams() { return Object.keys(TITLES).map((slug) => ({ slug })); }
export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }) { return { title: TITLES[(await params).slug] }; }

export default async function Policy({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  if (!TITLES[slug]) notFound();
  const s = await getSettings();
  const { settings } = await getBookingConfig();
  return (
    <>
      <PageHead title={TITLES[slug]} lede="Draft for review. Have these terms checked by a legal adviser before launch." />
      <section className="band tight" style={{ paddingTop: 0 }}><div className="wrap prose">
        {slug === "privacy" && <>
          <p>CRDC collects only what it needs to answer you, deliver what you book or buy, and keep proper records. This policy is written with India&apos;s Digital Personal Data Protection Act, 2023 in mind.</p>
          <h2>What we collect</h2><ul><li>Name, email, phone and country when you book, buy, enquire or subscribe.</li><li>Delivery address for artwork orders.</li><li>Files you choose to upload, such as reference images.</li><li>Payment status and reference from Razorpay. CRDC never receives or stores card numbers, UPI PINs or bank passwords.</li><li>Anonymous visit statistics, if analytics is enabled, without cookies or personal identifiers.</li></ul>
          <h2>Who processes it</h2><p>Supabase (database and file storage), Razorpay (payments), Resend (email). Each processes data only to provide its service.</p>
          <h2>How long we keep it</h2><p>Booking and order records are kept for as long as tax and accounting law requires. Enquiries that do not lead to work are deleted after two years. Uploaded reference files are deleted when a project ends, unless you ask us to keep them.</p>
          <h2>Your rights</h2><p>You may ask to see, correct or delete your data, or withdraw consent, by writing to {s.email}. We reply within 30 days.</p>
        </>}
        {slug === "terms" && <>
          <h2>Consultations</h2><p>Consultations are advice and education. They do not include physical restoration, conservation treatment or the making of artwork. Any such work is agreed separately in writing.</p>
          <h2>Artworks</h2><p>Each original artwork is unique and sold with a signed certificate of authenticity. Copyright and reproduction rights remain with the artist unless transferred in writing. Colours may look different on screen; please ask for more photographs before buying.</p>
          <h2>Commissions</h2><p>Commissions are made to an individual quotation. Work begins once the deposit is paid. Stages, timelines and approvals are set out in the quotation.</p>
          <h2>Custom materials</h2><p>Experimental and research materials are supplied for artistic use. Follow the safety notes supplied with each material. Results on your surface may differ from samples.</p>
          <h2>Research content</h2><p>Research notes are labelled as hypotheses, preliminary observations or verified findings. They are shared for knowledge and are not professional or scientific certification.</p>
          <h2>Payments</h2><p>Payments are processed by Razorpay in Indian rupees. Bookings and orders are confirmed only after payment is verified by our server.</p>
        </>}
        {slug === "refunds" && <>
          <h2>Consultations</h2><p>{settings.cancellation_policy}</p><p>If the studio needs to cancel, you choose a new time or receive a full refund.</p>
          <h2>Artworks</h2><p>If an artwork arrives damaged, tell us within 48 hours of delivery with photographs of the crate and work; we will arrange repair, replacement where possible, or a full refund. Other returns are accepted within 7 days of delivery if the work is returned in its original condition and packing; return shipping is paid by the buyer.</p>
          <h2>Commissions</h2><p>The deposit covers design and materials and is not refundable once work has begun. If CRDC cannot complete a commission, all payments are refunded.</p>
          <h2>Custom materials</h2><p>Custom-made materials cannot be returned unless they are faulty.</p>
          <h2>Workshops</h2><p>Full refund up to 7 days before the start date; after that, your place may be transferred to another person.</p>
          <h2>How refunds are paid</h2><p>Refunds return to the original payment method through Razorpay, usually within 5–7 working days of approval.</p>
        </>}
      </div></section>
    </>
  );
}
