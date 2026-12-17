import type { NextConfig } from "next";

const isDev = process.env.NODE_ENV === "development";

/**
 * Content Security Policy: the browser refuses anything not listed here, which
 * blocks most cross-site scripting and data-stealing attacks.
 *
 * - Scripts: only from this site. `'unsafe-inline'` is needed because pages are
 *   prerendered (nonces need per-request rendering). To tighten this later, see
 *   node_modules/next/dist/docs/app/guides/content-security-policy.md (SRI section).
 * - Images: this site, plus the Unsplash CDN used for sample room photos.
 * - connect-src: add the backend's origin here when the real API is connected.
 * - frame-ancestors 'none': nobody can put Harmony inside a frame (clickjacking).
 */
const csp = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval'" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data: https://images.unsplash.com",
  "font-src 'self' data:",
  `connect-src 'self'${isDev ? " ws: wss:" : ""}`,
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
  ...(isDev ? [] : ["upgrade-insecure-requests"]),
].join("; ");

const securityHeaders = [
  { key: "Content-Security-Policy", value: csp },
  // Don't let browsers guess file types (stops uploads being run as scripts).
  { key: "X-Content-Type-Options", value: "nosniff" },
  // Older browsers' version of frame-ancestors.
  { key: "X-Frame-Options", value: "DENY" },
  // Send only the site name to other sites, never full URLs (they can hold reset tokens).
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  // Turn off device features the app never uses.
  { key: "Permissions-Policy", value: "camera=(), microphone=(), geolocation=(), payment=(), usb=()" },
  // Always use HTTPS once a browser has seen the site (production only).
  ...(isDev ? [] : [{ key: "Strict-Transport-Security", value: "max-age=63072000; includeSubDomains; preload" }]),
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  // Don't advertise the framework in every response.
  poweredByHeader: false,
  async headers() {
    return [{ source: "/(.*)", headers: securityHeaders }];
  },
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
