import { ProductTable } from "@/components/admin/product-table";
import { listListings } from "@/lib/firebase/store";
import Link from "next/link";

export default async function ProductsPage() {
  const listings = await listListings("admin");
  const visible = listings.data.filter((item) => !item.archived);
  return (
    <div className="grid gap-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-3xl font-semibold tracking-tight">Productos</h1>
          <p className="mt-2 max-w-2xl text-sm text-muted">
            {visible.length} publicaciones, de la más nueva a la más vieja. Los vendidos siguen en este archivo. Las archivadas no se borran.
          </p>
        </div>
        <Link href="/admin/productos/nuevo" className="rounded-full bg-ink px-4 py-3 text-sm text-white">Nuevo equipo</Link>
      </div>
      {listings.status !== "ok" ? <p className="text-sm">{listings.message}</p> : null}
      <ProductTable listings={visible} />
    </div>
  );
}
