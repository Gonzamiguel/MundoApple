import { notFound } from "next/navigation";

import { ImageManager } from "@/components/admin/image-manager";
import { ListingForm } from "@/components/admin/listing-form";
import { UnitActions } from "@/components/admin/unit-actions";
import { listingToFormValues } from "@/features/catalog/form-listing";
import { getListingById, getPricing } from "@/lib/firebase/store";

export default async function EditProductPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const [listing, pricing] = await Promise.all([getListingById(id), getPricing()]);
  if (listing.status === "ok" && !listing.data) notFound();
  if (!listing.data) return <p>{listing.message}</p>;
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">{listing.data.modelName}</h1>
        <p className="mt-2 text-sm text-muted">Código {listing.data.internalCode}. El stock validado: {listing.data.stockValidated ? "sí" : "pendiente"}.</p>
      </div>
      <ImageManager listing={listing.data} />
      <UnitActions listing={listing.data} />
      <ListingForm values={listingToFormValues(listing.data)} editing pricing={pricing.data} />
    </div>
  );
}
