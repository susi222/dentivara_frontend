import { z } from "zod";

const schema = z.object({
  NEXT_PUBLIC_SITE_URL: z.url().optional(),
  // Set by Vercel: the site's main address, without https://. Follows a custom domain.
  VERCEL_PROJECT_PRODUCTION_URL: z.string().min(1).optional(),
});

const env = schema.parse({
  NEXT_PUBLIC_SITE_URL: process.env.NEXT_PUBLIC_SITE_URL || undefined,
  VERCEL_PROJECT_PRODUCTION_URL:
    process.env.VERCEL_PROJECT_PRODUCTION_URL || undefined,
});

/**
 * The site's public address, used in link previews, canonical links and the sitemap (server
 * code only). NEXT_PUBLIC_SITE_URL wins when set; on Vercel it is otherwise found automatically.
 */
export const siteUrl =
  env.NEXT_PUBLIC_SITE_URL ??
  (env.VERCEL_PROJECT_PRODUCTION_URL
    ? `https://${env.VERCEL_PROJECT_PRODUCTION_URL}`
    : "http://localhost:3000");
