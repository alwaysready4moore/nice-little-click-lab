import type { Metadata } from "next";
import Link from "next/link";
import { clickCollections } from "@/data/click-collections";
import { ClickCard } from "@/components/clicks/ClickCard";
import { WorkshopPageIntro } from "@/components/site/WorkshopPageIntro";
import { WorkshopArt } from "@/components/site/WorkshopArt";
import { workshopShelfDesign } from "@/data/workshop-shelves";
import styles from "@/components/site/workshop-interior.module.css";
import { JsonLd } from "@/components/seo/JsonLd";
import { clicks } from "@/data/clicks";
import {
  absoluteUrl,
  breadcrumbStructuredData,
  organizationId,
} from "@/lib/seo";
import { siteConfig } from "@/lib/site";

export const metadata: Metadata = {
  title: "Free Tools, Games, and Personalized Gifts",
  description:
    "Browse the small, focused web tools, games, and personalized gifts made by Nice Little Click Lab.",
  alternates: { canonical: "/clicks" },
  openGraph: {
    title: "Free Tools, Games, and Personalized Gifts",
    description:
      "Browse every live Click: focused browser tools, tiny games, and personalized downloads.",
    url: "/clicks",
    type: "website",
    images: [siteConfig.socialImage],
  },
  twitter: {
    card: "summary_large_image",
    title: "Free Tools, Games, and Personalized Gifts",
    description:
      "Small, useful web products for oddly specific moments.",
    images: [siteConfig.socialImage],
  },
};

function clickStructuredItem(click: (typeof clicks)[number]) {
  const url = absoluteUrl(`/clicks/${click.slug}`);

  if (click.purchaseMode === "free") {
    return {
      "@type": "SoftwareApplication",
      name: click.name,
      description: click.shortDescription,
      url,
      applicationCategory:
        click.slug === "please-advise"
          ? "GameApplication"
          : click.slug === "halloween-candy-calculator" ||
              click.slug === "gift-budget-splitter" ||
              click.slug === "take-your-seat" || click.slug === "coming-eventually"
            ? "LifestyleApplication"
            : "BusinessApplication",
      operatingSystem: "Web",
      isAccessibleForFree: true,
      publisher: { "@id": organizationId },
      offers: {
        "@type": "Offer",
        price: "0",
        priceCurrency: "USD",
        availability: "https://schema.org/InStock",
        url,
        seller: { "@id": organizationId },
      },
    };
  }

  return {
    "@type": "Product",
    name: click.name,
    description: click.shortDescription,
    url,
    sku: `CLICK-${String(click.number).padStart(3, "0")}`,
    category: "Personalized digital gift",
    brand: {
      "@type": "Brand",
      name: siteConfig.name,
    },
    manufacturer: { "@id": organizationId },
    offers: {
      "@type": "Offer",
      price: click.priceLabel.replace("$", ""),
      priceCurrency: "USD",
      availability: "https://schema.org/InStock",
      url,
      seller: { "@id": organizationId },
    },
  };
}

const catalogClicks = clickCollections.flatMap((shelf) => shelf.items);

const clickListStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ItemList",
      name: "Nice Little Click Lab products",
      description:
        "The current catalog of small web tools, games, and personalized digital gifts from Nice Little Click Lab.",
      numberOfItems: catalogClicks.length,
      itemListElement: catalogClicks.map((click, index) => ({
        "@type": "ListItem",
        position: index + 1,
        item: clickStructuredItem(click),
      })),
    },
    breadcrumbStructuredData([
      { name: "Home", path: "/" },
      { name: "Clicks", path: "/clicks" },
    ]),
  ],
};

export default function ClicksPage() {
  return (
    <>
      <JsonLd data={clickListStructuredData} />
      <div className={styles.page}>
        <WorkshopPageIntro label="THE WORKSHOP COLLECTION" title="All the Clicks." art="desk" note="Take a little look around.">
          <p className="text-lg">Pick something useful, make something personal, or play for a minute. Everything has its own little place on the workbench.</p>
        </WorkshopPageIntro>
        <nav aria-label="Click collections" className={styles.shelfNav}>
          {clickCollections.map(shelf => <Link key={shelf.id} href={`#${shelf.id}`}>{workshopShelfDesign(shelf).heading}</Link>)}
        </nav>
        <div className="space-y-8">
          {clickCollections.map(shelf => {
            const design = workshopShelfDesign(shelf);
            return (
              <section key={shelf.id} id={shelf.id} aria-labelledby={`${shelf.id}-heading`} className={`${styles.shelfSection} ${styles[design.art] ?? ""}`}>
                <header className={styles.shelfHeader}>
                  <div>
                    <p className="lab-label">{shelf.motif}</p>
                    <h2 id={`${shelf.id}-heading`}>{shelf.name}</h2>
                    <p>{shelf.description}</p>
                  </div>
                  <WorkshopArt kind={design.art} />
                </header>
                <div className={styles.shelfProducts}>
                  {shelf.items.map(click => <ClickCard key={click.slug} click={click} headingLevel={3} />)}
                </div>
              </section>
            );
          })}
        </div>
      </div>
    </>
  );
}
