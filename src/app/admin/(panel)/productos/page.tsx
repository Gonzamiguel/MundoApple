import Link from "next/link";

import { EquipmentBoard } from "@/components/admin/equipment-board";
import { listListings } from "@/lib/firebase/store";

export default async function ProductsPage() {
  const listings = await listListings("admin");
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Equipos</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            Cada iPhone se gestiona desde su ficha: datos, fotos, publicación y venta. En el local muestra lo que sigue en la tienda. Vendidos es el histórico.
          </p>
        </div>
        <Link href="/admin/productos/nuevo" className="rounded-full bg-ink px-4 py-3 text-sm text-white">Nuevo equipo</Link>
      </div>
      {listings.status !== "ok" ? <p className="text-sm">{listings.message}</p> : null}
      <EquipmentBoard listings={listings.data} />
    </div>
  );
}
