import type { Metadata } from "next";
import { notFound } from "next/navigation";

import { ProductView } from "@/components/site/product-view";
import { getBusiness, getConditionsContent, getPublicListingBySlug, listListings } from "@/lib/firebase/store";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const listing = await getPublicListingBySlug(slug);
  if (!listing.data) return { title: "Equipo no encontrado" };
  return {
    title: listing.data.seoTitle,
    description: listing.data.seoDescription,
    alternates: { canonical: `/producto/${listing.data.slug}` },
    robots: listing.data.stockStatus === "vendido" ? { index: false, follow: true } : undefined,
    openGraph: {
      title: listing.data.seoTitle,
      description: listing.data.seoDescription,
      images: listing.data.images.find((image) => image.url)?.url
        ? [{ url: listing.data.images.find((image) => image.url)!.url! }]
        : undefined,
    },
  };
}

export default async function ProductPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const [listingResult, listings, business, conditions] = await Promise.all([
    getPublicListingBySlug(slug),
    listListings("public"),
    getBusiness(),
    getConditionsContent(),
  ]);
  if (listingResult.status === "ok" && !listingResult.data) notFound();
  if (!listingResult.data) {
    return (
      <div className="mx-auto max-w-3xl px-5 py-20">
        <h1 className="text-3xl font-semibold tracking-tight">No se pudo abrir la ficha</h1>
        <p className="mt-4 text-muted">{listingResult.message ?? "Revisá la conexión con Firebase."}</p>
      </div>
    );
  }
  const related = listings.data
    .filter((item) => item.family === listingResult.data?.family && item.id !== listingResult.data?.id)
    .slice(0, 4);
  return (
    <ProductView
      listing={listingResult.data}
      related={related}
      business={business.data}
      conditions={conditions.data.body}
    />
  );
}
