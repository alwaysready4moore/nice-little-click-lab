import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ProductPreview } from "@/components/clicks/ProductPreview";
import { clickCollections } from "@/data/click-collections";
import { WorkshopArt } from "@/components/site/WorkshopArt";
import styles from "./workshop.module.css";

export const metadata: Metadata = {
  title: {
    absolute:
      "Tiny Web Tools, Games, and Personalized Gifts | Nice Little Click Lab",
  },
  description:
    "Make a free late gift certificate, arrange a seating chart, try free browser tools and games, or create a personalized puzzle gift.",
  alternates: { canonical: "/" },
  openGraph: {
    title: "Tiny Web Tools, Games, and Personalized Gifts",
    description:
      "Free browser tools, tiny games, and personalized digital gifts from Nice Little Click Lab.",
    url: "/",
    type: "website",
    images: ["/images/social/nice-little-click-lab-og.png"],
  },
  twitter: {
    card: "summary_large_image",
    title: "Tiny Web Tools, Games, and Personalized Gifts",
    description:
      "Free browser tools, tiny games, and personalized digital gifts for oddly specific moments.",
    images: ["/images/social/nice-little-click-lab-og.png"],
  },
};

const shelfStyle: Record<string, { art: "gift" | "work" | "plan" | "season"; heading: string; note: string }> = {
  "little-gifts": { art: "gift", heading: "The gift shelf", note: "For someone who deserves a little extra thought." },
  workday: { art: "work", heading: "Workday survival", note: "For when the calendar gets ideas above its station." },
  planning: { art: "plan", heading: "The planning desk", note: "A place for all those little details." },
  occasions: { art: "season", heading: "Oddly specific occasions", note: "For the things that only come up sometimes." },
};

export default function HomePage() {
  const liveShelves = clickCollections.map(shelf => ({ ...shelf, items: shelf.items.filter(click => click.status === "live") })).filter(shelf => shelf.items.length);
  return (
    <div className={styles.workshop}>
      <section className={styles.hero} aria-labelledby="workshop-title">
        <div className={styles.intro}>
          <p className="lab-label">GOOD LITTLE THINGS FOR THE INTERNET</p>
          <h1 id="workshop-title">Tiny web tools for <span className="font-display">oddly specific moments.</span></h1>
          <p className={styles.introCopy}>Make something for someone. Sort out a little problem. Take a very necessary break from your inbox.</p>
          <p className={styles.introNote}>No accounts. Just good little things that work.</p>
          <div className={styles.actions}>
            <a className="lab-button lab-button-primary" href="#workshop-shelves">Explore the workshop</a>
            <Link className="lab-button lab-button-secondary" href="/clicks">Browse all Clicks</Link>
          </div>
        </div>
        <div className={styles.scene}>
          <div className={styles.scenePaper}>
            <div className={styles.sceneLabel}><span>THE LITTLE WORKSHOP</span><span>DESK NO. 01</span></div>
            <WorkshopArt kind="desk" />
            <Image src="/images/click/click-sleeping-labcoat.webp" alt="Click, our sleepy lab assistant, resting on the workbench" width={360} height={240} priority className={styles.mascot} />
            <div className={styles.sceneNote}>Quality control is currently napping.</div>
          </div>
          <span className={styles.paperTab} aria-hidden="true">things in the making</span>
        </div>
      </section>

      <section className={styles.fresh} aria-labelledby="fresh-title">
        <div className={styles.freshCopy}>
          <div className={styles.freshTop}><span className="lab-label">FRESH OFF THE WORKBENCH</span><span className={styles.number}>CLICK 009</span></div>
          <h2 id="fresh-title">Coming Eventually</h2>
          <p>Still waiting for a present to arrive? Give them a little something to open in the meantime.</p>
          <Link className="lab-button lab-button-primary" href="/clicks/coming-eventually">Make a free gift IOU</Link>
        </div>
        <div className={styles.freshArt}><ProductPreview slug="coming-eventually" /></div>
      </section>

      <section id="workshop-shelves" className={styles.shelves} aria-labelledby="shelves-title">
        <div className={styles.sectionHeading}>
          <div><p className="lab-label">HAVE A LITTLE LOOK AROUND</p><h2 id="shelves-title">Find your little Click.</h2></div>
          <Link href="/clicks" className={styles.sectionLink}>See the whole collection →</Link>
        </div>
        <div className={styles.shelfGrid}>
          {liveShelves.map(shelf => {
            const design = shelfStyle[shelf.id] ?? { art: "plan" as const, heading: shelf.name, note: shelf.description };
            return (
              <article key={shelf.id} className={`${styles.shelf} ${styles[design.art]}`}>
                <div className={styles.shelfTop}>
                  <div><p className={styles.shelfLabel}>{shelf.motif}</p><h3>{design.heading}</h3><p>{design.note}</p></div>
                  <WorkshopArt kind={design.art} />
                </div>
                <ul className={styles.productList}>
                  {shelf.items.map(click => (
                    <li key={click.slug}><Link href={`/clicks/${click.slug}`} className={styles.productLink}>
                      <span className={styles.productNo}>{String(click.number).padStart(3,"0")}</span>
                      <span className={styles.productName}>{click.name}</span>
                      <span className={styles.price}>{click.priceLabel}</span>
                      <span aria-hidden="true" className={styles.arrow}>↗</span>
                    </Link></li>
                  ))}
                </ul>
              </article>
            );
          })}
        </div>
      </section>

      <section className={styles.giftSection} aria-labelledby="gift-title">
        <div className={styles.sectionHeading}>
          <div><p className="lab-label">MADE ESPECIALLY FOR SOMEONE</p><h2 id="gift-title">A gift with their name on it.</h2></div>
          <p>Make it personal, preview it free, print it at home.</p>
        </div>
        <div className={styles.giftGrid}>
          {liveShelves.flatMap(shelf => shelf.items).filter(click => click.slug === "custom-crossword" || click.slug === "custom-word-search").map(click => (
            <article key={click.slug} className={styles.giftProduct}>
              <ProductPreview slug={click.slug} />
              <div className={styles.giftCopy}>
                <h3>{click.name}</h3><p>{click.shortDescription}</p>
                <Link href={`/clicks/${click.slug}`} className="lab-button lab-button-primary">{click.actionLabel} · {click.priceLabel}</Link>
              </div>
            </article>
          ))}
        </div>
      </section>

      <section className={styles.notes} aria-labelledby="notes-title">
        <div className={styles.notePaper}>
          <p className="lab-label">A PAGE FROM CLICK&apos;S NOTEBOOK</p>
          <h2 id="notes-title">A little note from the Lab.</h2>
          <p>We&apos;ve rearranged the shelves so our little inventions are easier to find. The next one is still on the workbench.</p>
          <p className={styles.signoff}>Made with curiosity (and a few naps).</p>
          <Link href="/about" className={styles.sectionLink}>Meet the Lab →</Link>
        </div>
        <div className={styles.noteMascot}>
          <Image src="/images/click/click-writing.webp" alt="Click at work" width={260} height={200} />
          <span>Official lab notes. Mostly.</span>
        </div>
      </section>
    </div>
  );
}
