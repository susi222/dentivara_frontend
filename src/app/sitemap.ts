import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/env";

/** Pages anyone can open without an account. */
const PUBLIC_PAGES = [
  "/",
  "/register",
  "/login",
  "/about",
  "/privacy",
  "/terms",
  "/refunds",
];

/** /sitemap.xml: the pages search engines should list. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PUBLIC_PAGES.map((path) => ({ url: new URL(path, siteUrl).href }));
}
