import type { MetadataRoute } from "next";
import { rooms } from "@/content/rooms";
import { siteUrl } from "@/lib/site-url";

export default function sitemap(): MetadataRoute.Sitemap {
  const pages = ["/", ...rooms.map((room) => `/stay/${room.slug}`), "/house-rules"];
  return pages.map((page) => ({ url: `${siteUrl()}${page}` }));
}
