import type { Metadata } from "next";
import { GoogleAnalytics } from "@next/third-parties/google";
import "./globals.css";
import { SiteFooter } from "@/components/site/SiteFooter";
import { SiteHeader } from "@/components/site/SiteHeader";
import { FreshFromLabBanner } from "@/components/site/FreshFromLabBanner";
import { JsonLd } from "@/components/seo/JsonLd";
import { siteConfig } from "@/lib/site";

const verification: Metadata["verification"] = {
  google: "dZ4RUbTya7GmHhhftb2Om4X1Bb4rOodDwB_D7uJOHG8",
  ...(process.env.BING_SITE_VERIFICATION
    ? { other: { "msvalidate.01": process.env.BING_SITE_VERIFICATION } }
    : {}),
};

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  applicationName: siteConfig.name,
  title: {
    default: "Nice Little Click Lab | Tiny tools for oddly specific moments",
    template: "%s | Nice Little Click Lab",
  },
  description: siteConfig.description,
  publisher: siteConfig.name,
  category: "technology",
  referrer: "origin-when-cross-origin",
  verification,
  other: {
    "p:domain_verify": "c90b8826f657add25d2e594c0725b04d",
  },
  icons: {
    icon: "/icon.svg",
    shortcut: "/icon.svg",
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-image-preview": "large",
      "max-snippet": -1,
      "max-video-preview": -1,
    },
  },
  openGraph: {
    type: "website",
    locale: "en_US",
    url: "/",
    siteName: siteConfig.name,
    title: "Nice Little Click Lab",
    description: siteConfig.description,
    images: [
      {
        url: siteConfig.socialImage,
        width: 1200,
        height: 630,
        alt: "Nice Little Click Lab logo with Click, the golden retriever lab assistant",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: "Nice Little Click Lab",
    description: siteConfig.description,
    images: [siteConfig.socialImage],
  },
};

const websiteStructuredData = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Organization",
      "@id": `${siteConfig.url}/#organization`,
      name: siteConfig.name,
      alternateName: siteConfig.shortName,
      url: siteConfig.url,
      description: siteConfig.longDescription,
      email: siteConfig.email,
      logo: {
        "@type": "ImageObject",
        url: `${siteConfig.url}/images/click/03-badge-circle-mark.png`,
      },
      legalName: siteConfig.operator,
      contactPoint: {
        "@type": "ContactPoint",
        contactType: "customer support",
        email: siteConfig.email,
        availableLanguage: "English",
      },
    },
    {
      "@type": "WebSite",
      "@id": `${siteConfig.url}/#website`,
      name: siteConfig.name,
      alternateName: siteConfig.shortName,
      url: siteConfig.url,
      description: siteConfig.longDescription,
      inLanguage: siteConfig.locale,
      publisher: {
        "@id": `${siteConfig.url}/#organization`,
      },
    },
  ],
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en" data-scroll-behavior="smooth">
      <body>
        <a className="skip-link" href="#main-content">
          Skip to content
        </a>
        <SiteHeader />
        <FreshFromLabBanner />
        <main id="main-content" tabIndex={-1}>{children}</main>
        <SiteFooter />
        <JsonLd data={websiteStructuredData} />
      </body>
      {process.env.NODE_ENV === "production" ? (
        <GoogleAnalytics gaId="G-VPP8HQ08RC" />
      ) : null}
    </html>
  );
}
