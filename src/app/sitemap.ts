import type { MetadataRoute } from "next";

import { listListings } from "@/lib/firebase/store";
import { siteUrl } from "@/lib/utils";

export const dynamic = "force-dynamic";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const base = siteUrl();
  const staticRoutes = ["", "/catalogo", "/usados", "/nuevos", "/proximos-ingresos", "/nosotros", "/preguntas-frecuentes"].map(
    (path) => ({
      url: `${base}${path || "/"}`,
      changeFrequency: "daily" as const,
      priority: path === "" ? 1 : 0.7,
    }),
  );
  const listings = await listListings("public");
  const products = listings.data.map((listing) => ({
    url: `${base}/producto/${listing.slug}`,
    changeFrequency: "daily" as const,
    priority: 0.8,
  }));
  return [...staticRoutes, ...products];
}
