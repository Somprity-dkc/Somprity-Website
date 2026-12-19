import type { MetadataRoute } from "next";
import { absolute, SITE_URL } from "@/lib/seo";

/**
 * There was no robots.txt at all, so a crawler had no directives and no
 * pointer to the sitemap.
 *
 * The admin is disallowed because it has no business in an index — it is
 * behind a login and every URL under it is private. The OG image route is
 * disallowed as well: it renders pictures for social cards, not pages.
 */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/admin/", "/api/"] }],
    sitemap: absolute("/sitemap.xml"),
    host: SITE_URL,
  };
}
