import type { Metadata } from "next";

import { HomeView } from "@/components/site/home-view";
import { getBusiness, getHomeContent, getPricing, listListings } from "@/lib/firebase/store";

export async function generateMetadata(): Promise<Metadata> {
  const business = await getBusiness();
  return {
    title: business.data.seoTitle,
    description: business.data.seoDescription,
    alternates: { canonical: "/" },
  };
}

export default async function HomePage() {
  const [home, listings, business, pricing] = await Promise.all([
    getHomeContent(),
    listListings("public"),
    getBusiness(),
    getPricing(),
  ]);
  const status = listings.status !== "ok" ? listings.status : business.status;
  return (
    <HomeView
      home={home.data}
      listings={listings.data}
      business={business.data}
      pricing={pricing.data}
      status={status}
    />
  );
}
