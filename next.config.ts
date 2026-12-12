import type { NextConfig } from "next";
import { BACKEND_URL } from "./src/lib/backend";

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
  { key: "Content-Security-Policy", value: "frame-ancestors 'none'" },
];

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  poweredByHeader: false,
  async headers() {
    return [{ source: "/:path*", headers: securityHeaders }];
  },
  // The interview guides and practice pages are kept for the paid plan; until then their old
  // addresses open the interview readiness checklist.
  async redirects() {
    return [
      // The separate admin login is gone: admins sign in on the normal login page.
      { source: "/admin/login", destination: "/login", permanent: false },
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
