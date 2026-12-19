import type { MetadataRoute } from "next";
import { BLOG_POSTS } from "@/lib/blog";

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000";

/** The public pages search engines should know about: the home page, listings and the journal. */
export default function sitemap(): MetadataRoute.Sitemap {
  const url = (path: string) => new URL(path, SITE_URL).href;
  return [
    { url: url("/"), changeFrequency: "weekly", priority: 1 },
    { url: url("/properties"), changeFrequency: "daily", priority: 0.8 },
    { url: url("/blog"), changeFrequency: "weekly", priority: 0.6 },
    ...BLOG_POSTS.map((p) => ({ url: url(`/blog/${p.slug}`), lastModified: p.date, changeFrequency: "monthly" as const, priority: 0.5 })),
  ];
}
