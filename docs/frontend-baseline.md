# Frontend baseline — December 13, 2026

## Release verification

- CI: lint, TypeScript, regression tests, production build.
- Browser: 320px, 375px, tablet and desktop; zoom 200%; visible keyboard focus; reduced motion; screen reader labels; no horizontal overflow except the intended seating canvas.
- Paid puzzles: Stripe test-mode cancellation, successful receipt, retry, valid/invalid backup, blocked storage. Do not make live charges for QA.
- Check both receipt documents directly: Content-Security-Policy allows only first-party connections/scripts (apart from development inline/eval allowances), Referrer-Policy is no-referrer, no Google Analytics requests in DevTools Network.
- Navigate from receipt to catalog and check that no session_id appears in any outbound request or referrer. Ordinary public pages should still record analytics.
- GA4 property admin (requires owner/editor): Admin → Data streams → Web stream → Redact data. Enable URL query parameter redaction for session_id; keep email redaction enabled. Inspect enhanced measurement settings, especially form interactions and outbound clicks. Confirm with DebugView/Network, using test data only. Do not treat a code change alone as proof that historical data was never collected.
- Check deployed sitemap and robots.txt, canonical origin, all live product routes, no indexed receipt routes, and machine-readable llms.txt catalog.
- Run Lighthouse on homepage, catalog, and representative builders; record mobile LCP, CLS, INP where available and accessibility results. No baseline score is claimed until measured.
- Confirm print output excludes editor and related-product cards. Check sample paper layout on narrow screens.

## Scope

The Lab uses Next.js/React, Netlify, Stripe for two paid puzzle products, and GA4 for ordinary traffic. No new dependency, storage system, payment provider, or visual identity changes in this pass. The receipt CSP protects a full document load; GA4 redaction is still recommended as defense in depth for browser history and analytics settings.

Google references:
- https://support.google.com/analytics/answer/13544947
- https://developers.google.com/tag-platform/security/guides/privacy
