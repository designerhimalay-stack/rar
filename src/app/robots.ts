import type { MetadataRoute } from "next";

/** Search engines may read the site, never the admin or the content API. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/admin/", "/api/"] }],
    sitemap: new URL("/sitemap.xml", process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").href,
  };
}
