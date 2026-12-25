import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";
import { countedPages, trackingHosts } from "./src/lib/visit-tracking";

const isDevelopment = process.env.NODE_ENV === "development";
const botCheck = "https://challenges.cloudflare.com";

/** The address Vercel gives every project. The same site must not be found under two names. */
const vercelHost = "tarazuapp.vercel.app";

/** What a page may load. Anything from a site that is not named here is refused. */
const baseRules = [
  "default-src 'self'",
  // Next.js puts small scripts in the page. Development also needs eval, for fast reloading.
  `script-src 'self' 'unsafe-inline' 'wasm-unsafe-eval' ${isDevelopment ? "'unsafe-eval' " : ""}${botCheck}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data: blob:",
  "font-src 'self'",
  `connect-src 'self' ${isDevelopment ? "ws: " : ""}${botCheck}`,
  `frame-src ${botCheck}`,
  "worker-src 'self' blob:",
  "media-src 'self' blob:",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

/** The same rules, with more sites allowed for scripts, pictures and sending. */
const rulesAllowing = (sites: string[]) => baseRules.replace(/(script|img|connect)-src/g, (kind) => [kind, ...sites].join(" "));

const securityHeaders = [
  { key: "Content-Security-Policy", value: baseRules },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin" },
  // The camera is kept for our own site, for scanning barcodes with a phone.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
  // Browsers ignore this on http, so it does not affect this PC.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Our own page for wrong addresses. The app has several root layouts, so this is the only way.
  experimental: { globalNotFound: true },
  // Vercel starts the daily job at its own address and does not follow a redirect, so /api stays there.
  redirects: async () => [{ source: "/:path((?!api/).*)", has: [{ type: "host", value: vercelHost }], destination: "https://tarazuapp.com/:path", permanent: true }],
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    // Only the pages that count visits may reach the companies that count them.
    ...countedPages.map((source) => ({ source, headers: [{ key: "Content-Security-Policy", value: rulesAllowing(trackingHosts) }] })),
    // The offline helper must never be an old copy.
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
  ],
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
