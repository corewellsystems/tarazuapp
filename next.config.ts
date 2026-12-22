import type { NextConfig } from "next";
import createNextIntlPlugin from "next-intl/plugin";

const isDevelopment = process.env.NODE_ENV === "development";
const botCheck = "https://challenges.cloudflare.com";

/** What a page may load. Anything from another site is refused, apart from the bot check. */
const contentRules = [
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

const securityHeaders = [
  { key: "Content-Security-Policy", value: contentRules },
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // The camera is kept for our own site, for scanning barcodes with a phone.
  { key: "Permissions-Policy", value: "camera=(self), microphone=(), geolocation=(), payment=()" },
  // Browsers ignore this on http, so it does not affect this PC.
  { key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains" },
];

const nextConfig: NextConfig = {
  poweredByHeader: false,
  // Our own page for wrong addresses. The app has several root layouts, so this is the only way.
  experimental: { globalNotFound: true },
  headers: async () => [
    { source: "/:path*", headers: securityHeaders },
    // The offline helper must never be an old copy.
    { source: "/sw.js", headers: [{ key: "Cache-Control", value: "no-cache" }] },
  ],
};

export default createNextIntlPlugin("./src/i18n/request.ts")(nextConfig);
