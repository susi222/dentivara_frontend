import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

/** /robots.txt: search engines may list the public pages, not the signed-in ones. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: [
        "/api/",
        "/admin",
        "/applications",
        "/compare",
        "/dashboard",
        "/interview-prep",
        "/plan",
        "/preparation",
        "/profile",
        "/saved",
        "/schools",
        "/verify-email",
      ],
    },
    sitemap: new URL("/sitemap.xml", siteUrl).href,
  };
}
