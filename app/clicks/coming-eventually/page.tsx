import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbStructuredData, organizationId } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { ComingEventuallyBuilder } from "./ComingEventuallyBuilder";

const path = "/clicks/coming-eventually";
const description = "Gift arriving late? Make a free personalized printable gift IOU certificate with optional shipment tracking, QR code, and an editable email. No account required.";
export const metadata: Metadata = {
  title: "Coming Eventually | Free Late Gift Certificate Maker",
  description,
  alternates: { canonical: path },
  openGraph: { title: "Coming Eventually", description, url: path, images: [siteConfig.socialImage] },
};
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "SoftwareApplication", name: "Coming Eventually", applicationCategory: "LifestyleApplication", operatingSystem: "Web", url: siteConfig.url + path, description, isAccessibleForFree: true, publisher: { "@id": organizationId }, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    breadcrumbStructuredData([{name:"Home",path:"/"},{name:"Clicks",path:"/clicks"},{name:"Coming Eventually",path}]),
  ],
};
export default function ComingEventuallyPage() {
  return <><JsonLd data={structuredData}/><ComingEventuallyBuilder/><section className="mx-auto max-w-4xl px-6 pb-12"><h2 className="font-display text-3xl">A few questions for dispatch</h2><div className="mt-4 grid gap-3">{[
    ["Is it really free?", "Yes. Every design, PDF, image and email draft is free."],
    ["Does Click actually track my package?", "No. Click suggests a carrier from the number and builds a link to the carrier's tracking page. Check the carrier before sharing. No live status or delivery prediction is provided."],
    ["Can I keep the gift a surprise?", "Yes. Leave the gift description hidden and choose whether to include tracking. Review your message and tracking page before sending."],
    ["Can I print it or send it by email?", "Download the landscape Letter or A4 PDF to print, or download a PNG to share. Open your email app with a prefilled message and attach the certificate yourself if you wish."],
  ].map(([q,a])=><details key={q} className="lab-panel p-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-3 leading-7 text-[var(--muted)]">{a}</p></details>)}</div></section></>;
}
