import type { NextConfig } from "next";
import { receiptPaths } from "./lib/analytics-policy";

const isDevelopment = process.env.NODE_ENV !== "production";
// Keep production analytics on ordinary pages, but not receipt documents.
function buildContentSecurityPolicy(allowAnalytics: boolean) {
  const analytics = allowAnalytics && !isDevelopment;
  const ga4ScriptSrc = analytics ? " https://www.googletagmanager.com" : "";
  const ga4ImgSrc = analytics ? " https://www.googletagmanager.com https://*.google-analytics.com" : "";
  const ga4ConnectSrc = analytics
    ? " https://www.googletagmanager.com https://*.google-analytics.com https://*.google.com"
    : "";

  return [
    "default-src 'self'",
    `script-src 'self' 'unsafe-inline'${isDevelopment ? " 'unsafe-eval'" : ga4ScriptSrc}`,
    "style-src 'self' 'unsafe-inline'",
    `img-src 'self' data: blob:${ga4ImgSrc}`,
    "font-src 'self' data:",
    "media-src 'self' blob:",
    `connect-src 'self'${ga4ConnectSrc}`,
    "worker-src 'self' blob:",
    "object-src 'none'",
    "base-uri 'self'",
    "form-action 'self' https://checkout.stripe.com",
    "frame-ancestors 'none'",
    ...(isDevelopment ? [] : ["upgrade-insecure-requests"]),
  ].join("; ");
}

const securityHeaders = [
  { key: "Content-Security-Policy", value: buildContentSecurityPolicy(true) },
  { key: "Cross-Origin-Opener-Policy", value: "same-origin" },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "X-Permitted-Cross-Domain-Policies", value: "none" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=()" },
  { key: "Strict-Transport-Security", value: "max-age=31536000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  reactStrictMode: true,
  poweredByHeader: false,
  async headers() {
    return [
      { source: "/(.*)", headers: securityHeaders },
      // Next applies the last matching header value. Receipt pages have a
      // separate, first-party-only policy and never forward their URL as referrer.
      ...receiptPaths.map((source) => ({
        source,
        headers: [
          { key: "Content-Security-Policy", value: buildContentSecurityPolicy(false) },
          { key: "Referrer-Policy", value: "no-referrer" },
        ],
      })),
    ];
  },
};

export default nextConfig;
