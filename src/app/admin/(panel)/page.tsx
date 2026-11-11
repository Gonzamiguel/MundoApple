import Link from "next/link";

import { formatArsFromCents } from "@/lib/money";
import { isPubliclyAvailable } from "@/lib/stock";
import { getPricing, listActivity, listListings } from "@/lib/firebase/store";

export default async function DashboardPage() {
  const [listings, pricing, activity] = await Promise.all([listListings("admin"), getPricing(), listActivity(8)]);
  const active = listings.data.filter((item) => !item.archived);
  const cards = [
    ["Publicaciones", active.length],
    ["Disponibles", active.filter((item) => isPubliclyAvailable(item)).length],
    ["Nuevos", active.filter((item) => item.condition === "nuevo").length],
    ["Usados", active.filter((item) => item.condition === "usado").length],
    ["Reservados", active.filter((item) => item.stockStatus === "reservado").length],
    ["Vendidos", active.filter((item) => item.stockStatus === "vendido").length],
    ["Próximos ingresos", active.filter((item) => item.stockStatus === "proximo_ingreso").length],
    ["Destacados", active.filter((item) => item.featured && item.published).length],
  ];

  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Dashboard</h1>
        <p className="mt-2 text-sm text-muted">
          Cotización vigente: 1 USD = {formatArsFromCents(pricing.data.usdRateScaled)}. Los números salen del inventario cargado.
        </p>
      </div>
      {listings.status !== "ok" ? <p className="text-sm">{listings.message}</p> : null}
      <div className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value]) => (
          <article key={String(label)} className="rounded-[28px] bg-white p-5">
            <p className="text-sm text-muted">{label}</p>
            <p className="mt-2 text-3xl font-semibold">{value}</p>
          </article>
        ))}
      </div>
      <div className="flex flex-wrap gap-2 text-sm">
        <Link href="/admin/productos/nuevo" className="rounded-full bg-ink px-4 py-2 text-white">Agregar producto</Link>
        <Link href="/admin/precios" className="rounded-full border border-line bg-white px-4 py-2">Cambiar cotización</Link>
        <Link href="/admin/inventario" className="rounded-full border border-line bg-white px-4 py-2">Administrar stock</Link>
        <Link href="/admin/contenidos" className="rounded-full border border-line bg-white px-4 py-2">Editar contenido</Link>
      </div>
      <section className="rounded-[28px] bg-white p-5">
        <h2 className="text-lg font-semibold">Actividad reciente</h2>
        {activity.data.length === 0 ? (
          <p className="mt-3 text-sm text-muted">Todavía no hay movimientos registrados.</p>
        ) : (
          <ul className="mt-4 grid gap-3 text-sm">
            {activity.data.map((item) => (
              <li key={item.id} className="border-t border-line pt-3">
                <p>{item.summary}</p>
                <p className="text-xs text-muted">{new Date(item.at).toLocaleString("es-AR")} · {item.actor}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
