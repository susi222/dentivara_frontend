import type { NextConfig } from "next";
import { BACKEND_URL } from "./src/lib/backend";

const isDev = process.env.NODE_ENV === "development";

/**
 * What our pages may load. Everything comes from our own address except the OpenStreetMap map on
 * school pages. Next.js puts small inline scripts in its pre-built pages, so 'unsafe-inline' is
 * needed (the alternative, a nonce, would make every page render on request); scripts, styles and
 * data from other websites are still blocked. Development also needs eval and Vercel's debug
 * analytics script.
 */
const contentSecurityPolicy = [
  "default-src 'self'",
  `script-src 'self' 'unsafe-inline'${isDev ? " 'unsafe-eval' https://va.vercel-scripts.com" : ""}`,
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' blob: data:",
  "font-src 'self'",
  "frame-src https://www.openstreetmap.org",
  "object-src 'none'",
  "base-uri 'self'",
  "form-action 'self'",
  "frame-ancestors 'none'",
].join("; ");

const securityHeaders = [
  { key: "X-Content-Type-Options", value: "nosniff" },
  { key: "X-Frame-Options", value: "DENY" },
  { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
  {
    key: "Permissions-Policy",
    value: "camera=(), microphone=(), geolocation=()",
  },
  {
    key: "Strict-Transport-Security",
    value: "max-age=63072000; includeSubDomains; preload",
  },
  { key: "Content-Security-Policy", value: contentSecurityPolicy },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  // Development only: the default corner (bottom left) covers the account menu.
  devIndicators: { position: "bottom-right" },
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // The interview guides and practice pages are kept for the paid plan; until then their old
  // addresses open the interview readiness checklist.
  async redirects() {
    return [
      // The school list used to be the dashboard: its old filtered links open the new page.
      ...["q", "state", "visa", "due", "program", "page"].map((key) => ({
        source: "/dashboard",
        has: [{ type: "query" as const, key }],
        destination: "/schools",
        permanent: false,
      })),
      // The separate admin login is gone: admins sign in on the normal login page.
      { source: "/admin/login", destination: "/login", permanent: false },
      // There's no page for the bare user-list address: the list is the admin home page.
      { source: "/admin/users", destination: "/admin", permanent: false },
      // Password resets use an emailed code now, entered on /forgot-password.
      {
        source: "/reset-password",
        destination: "/forgot-password",
        permanent: false,
      },
      {
        source: "/interview-prep/:path+",
        destination: "/interview-prep",
        permanent: false,
      },
    ];
  },
  // The browser calls /api/* on this origin; Next.js forwards those requests to the backend.
  // Same origin means the backend's session cookie works without CORS. Rewrites are resolved
  // at build time, so set BACKEND_URL before `next build`.
  async rewrites() {
    return [
      { source: "/api/:path*", destination: `${BACKEND_URL}/api/:path*` },
    ];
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
