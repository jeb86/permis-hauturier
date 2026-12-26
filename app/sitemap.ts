import type { MetadataRoute } from "next";
export const dynamic = "force-static";
export default function sitemap(): MetadataRoute.Sitemap {
  if (process.env.PHN_PUBLIC_SITE !== "1") return [];
  return ["/", "/permis-hauturier-candidat-libre/", "/cours/", "/exercices/"].map(path => ({ url: `https://permis-hauturier.net${path}` }));
}
