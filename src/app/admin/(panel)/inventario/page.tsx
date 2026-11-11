import { InventoryBoard } from "@/components/admin/inventory-board";
import { listListings } from "@/lib/firebase/store";
import { isInStore } from "@/lib/stock";

export default async function InventoryPage() {
  const listings = await listListings("admin");
  const inStore = listings.data.filter((item) => isInStore(item));
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Inventario</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          Acá está lo que sigue en el local. Al anotar una venta, el equipo sale de esta lista y queda en Productos como vendido. Si es un sellado con varias unidades, se descuenta solo la cantidad vendida.
        </p>
      </div>
      <InventoryBoard listings={inStore} />
    </div>
  );
}
