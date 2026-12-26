import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function robots(): MetadataRoute.Robots {
  return { rules: { userAgent: "*", allow: "/" }, ...(process.env.PHN_PUBLIC_SITE === "1" ? { sitemap: "https://permis-hauturier.net/sitemap.xml" } : {}) };
}
