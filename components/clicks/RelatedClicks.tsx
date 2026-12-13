import Link from "next/link";
import { getRelatedClicks } from "@/data/click-collections";

export function RelatedClicks({ slug }: { slug: string }) {
  const related = getRelatedClicks(slug);
  if (!related.length) return null;

  return (
    <section aria-labelledby="related-clicks-heading" className="mx-auto max-w-6xl px-6 pb-14 print:hidden">
      <div className="border-t border-dashed border-[var(--border)] pt-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="lab-label">A LITTLE MORE FROM THE LAB</p>
            <h2 id="related-clicks-heading" className="lab-heading mt-2 text-3xl sm:text-4xl">
              While you’re here...
            </h2>
          </div>
          <Link href="/clicks" className="font-bold text-[var(--accent-strong)] underline underline-offset-4">
            All the Clicks
          </Link>
        </div>
        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          {related.map((click) => (
            <Link key={click.slug} href={`/clicks/${click.slug}`} className="lab-card group flex h-full flex-col gap-3 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <p className="lab-label">CLICK NO. {String(click.number).padStart(3, "0")}</p>
                <span className="text-sm font-semibold">{click.priceLabel}</span>
              </div>
              <h3 className="text-xl font-black tracking-[-0.03em]">{click.name}</h3>
              <p className="leading-6 text-[var(--muted)]">{click.shortDescription}</p>
              <p className="mt-auto font-bold text-[var(--accent-strong)] group-hover:underline">{click.actionLabel} →</p>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
