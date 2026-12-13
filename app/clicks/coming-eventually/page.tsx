import { RelatedClicks } from "@/components/clicks/RelatedClicks";
import type { Metadata } from "next";
import { JsonLd } from "@/components/seo/JsonLd";
import { breadcrumbStructuredData, organizationId } from "@/lib/seo";
import { siteConfig } from "@/lib/site";
import { ComingEventuallyBuilder } from "./ComingEventuallyBuilder";

const path = "/clicks/coming-eventually";
const description = "Make a free printable certificate for a late gift. Add a personal note, include a tracking link or QR code, or prepare an email.";
export const metadata: Metadata = {
  title: "Coming Eventually | Free Late Gift Certificate Maker",
  description,
  alternates: { canonical: path },
  twitter: { card: "summary_large_image", title: "Coming Eventually", description, images: ["/images/social/coming-eventually.png"] },
  openGraph: { title: "Coming Eventually", description, url: path, images: [{ url: "/images/social/coming-eventually.png", width: 1200, height: 630, alt: "Coming Eventually, a free gift certificate maker featuring courier Click" }] },
};
const structuredData = {
  "@context": "https://schema.org",
  "@graph": [
    { "@type": "SoftwareApplication", name: "Coming Eventually", applicationCategory: "LifestyleApplication", operatingSystem: "Web", url: siteConfig.url + path, description, isAccessibleForFree: true, publisher: { "@id": organizationId }, offers: { "@type": "Offer", price: "0", priceCurrency: "USD" } },
    breadcrumbStructuredData([{name:"Home",path:"/"},{name:"Clicks",path:"/clicks"},{name:"Coming Eventually",path}]),
  ],
};
export default function ComingEventuallyPage() {
  return <><JsonLd data={structuredData}/><ComingEventuallyBuilder/><section className="mx-auto max-w-4xl px-6 pb-12"><h2 className="font-display text-3xl">Frequently asked questions</h2><div className="mt-4 grid gap-3">{[
    ["Is it free?", "Yes. Every design, PDF, image and email draft is free."],
    ["Can I track my gift?", "You can open the carrier's tracking page from your tracking number or link. Check that the suggested carrier is correct. Coming Eventually does not check delivery status itself."],
    ["Can I keep the gift a surprise?", "Yes. Leave the gift description hidden and choose whether to include tracking. Review your message and tracking page before sending."],
    ["Can I print it or send it by email?", "Download the landscape Letter or A4 PDF to print, or download a PNG to share. Open your email app with a prefilled message and attach the certificate yourself if you wish."],
  ].map(([q,a])=><details key={q} className="lab-panel p-4"><summary className="cursor-pointer font-bold">{q}</summary><p className="mt-3 leading-7 text-[var(--muted)]">{a}</p></details>)}</div></section><RelatedClicks slug="coming-eventually" /></>;
}
