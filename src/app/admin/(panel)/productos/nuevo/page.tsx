import { ListingForm } from "@/components/admin/listing-form";
import { emptyListingForm } from "@/features/catalog/form-listing";
import { getPricing, listListings } from "@/lib/firebase/store";
import { nextUnitCode } from "@/lib/sales";

export default async function NewProductPage() {
  const [listings, pricing] = await Promise.all([listListings("admin"), getPricing()]);
  const codes = listings.data.map((item) => item.internalCode);
  const nextCodes = {
    usado: nextUnitCode(codes, "usado"),
    nuevo: nextUnitCode(codes, "nuevo"),
  };
  const values = emptyListingForm();
  values.id = nextCodes.usado;
  return (
    <div className="grid gap-4">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Nuevo equipo</h1>
        <p className="mt-2 text-sm text-muted">El código ya está propuesto. Anotalo en la caja y guardá la ficha. Después vas a poder subir las fotografías.</p>
      </div>
      <ListingForm values={values} editing={false} nextCodes={nextCodes} pricing={pricing.data} />
    </div>
  );
}
