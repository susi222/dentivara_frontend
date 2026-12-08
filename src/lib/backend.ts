/**
 * Base URL of the backend API, used by server-side code (Server Components, next.config.ts
 * rewrites). The browser never calls it directly: it calls /api/* on the frontend's own
 * origin, which Next.js forwards here.
 */
export const BACKEND_URL = (
  process.env.BACKEND_URL ?? "http://localhost:4000"
).replace(/\/+$/, "");
