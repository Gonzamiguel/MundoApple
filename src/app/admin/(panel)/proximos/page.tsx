import Link from "next/link";

import { listListings } from "@/lib/firebase/store";

export default async function IncomingAdminPage() {
  const listings = await listListings("admin");
  const incoming = listings.data.filter((item) => item.stockStatus === "proximo_ingreso" && !item.archived);
  return (
    <div>
      <h1 className="text-3xl font-semibold tracking-tight">Próximos ingresos</h1>
      {incoming.length === 0 ? <p className="mt-4 text-sm text-muted">No hay equipos marcados como próximo ingreso.</p> : null}
      <ul className="mt-6 grid gap-3">
        {incoming.map((item) => (
          <li key={item.id} className="rounded-[28px] bg-white px-5 py-4">
            <Link href={`/admin/productos/${item.id}`} className="font-medium hover:underline">
              {item.modelName} · {item.storageGb} GB · {item.colorName ?? "Color a confirmar"}
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}
