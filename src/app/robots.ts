import type { MetadataRoute } from "next";
import { siteUrl } from "@/lib/site-url";

export default function robots(): MetadataRoute.Robots {
  // Keep test copies of the site out of Google.
  const testCopy = !!process.env.VERCEL && process.env.VERCEL_ENV !== "production";
  return {
    rules: testCopy ? { userAgent: "*", disallow: "/" } : { userAgent: "*", allow: "/", disallow: "/api/" },
    sitemap: `${siteUrl()}/sitemap.xml`,
  };
}
