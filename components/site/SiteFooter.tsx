import Link from "next/link";
import Image from "next/image";
import styles from "./workshop-interior.module.css";

export function SiteFooter() {
  return (
    <footer className="site-footer border-t border-dashed border-[#c9b38e] bg-[var(--surface)]">
      <div className="site-footer-inner mx-auto grid max-w-6xl gap-8 px-6 py-10 md:grid-cols-[1fr_auto] md:items-end">
        <div className={styles.footerSign}>
          <Image src="/images/click/click-sleeping-labcoat.webp" alt="" width={140} height={94} sizes="70px" />
          <div>
          <Link href="/" className="site-footer-brand flex items-baseline gap-2">
            <span className="font-display text-3xl">nice little click</span>
            <span className="text-xs font-extrabold uppercase tracking-[0.18em] text-[var(--accent-strong)]">
              lab
            </span>
          </Link>

          <p className="font-handwritten mt-2 text-lg text-[var(--accent-strong)]">
            Run by Click. Supervised loosely.
          </p>
          <p className="mt-1 text-xs text-[var(--muted)]">Made with curiosity. Built without bloat.</p>
          </div>
        </div>

        <nav
          aria-label="Footer navigation"
          className="site-footer-nav flex flex-wrap gap-x-5 gap-y-3 text-sm font-medium text-[var(--muted)]"
        >
          <Link href="/clicks">Clicks</Link>
          <Link href="/guides">Guides</Link>
          <Link href="/about">About</Link>
          <Link href="/about#meet-click">Meet Click</Link>
          <Link href="/contact">Contact</Link>
          <Link href="/privacy">Privacy</Link>
          <Link href="/terms">Terms</Link>
        </nav>
      </div>
    </footer>
  );
}
