import Link from "next/link";

import { CatalogFilters } from "@/components/site/catalog-filters";
import { ProductCard } from "@/components/site/product-card";
import { Button, Input } from "@/components/ui";
import { toProductCard } from "@/features/catalog/present";
import { applyCatalogFilters, filterOptions, readFilters, type CatalogFilters as Filters } from "@/lib/filters";
import { getBusiness, listListings } from "@/lib/firebase/store";
import type { Listing } from "@/types/domain";

export async function CatalogScreen({
  title,
  description,
  pathname,
  params,
  lock = {},
}: {
  title: string;
  description: string;
  pathname: string;
  params: Record<string, string | string[] | undefined>;
  lock?: Partial<Filters>;
}) {
  const [listingsResult, businessResult] = await Promise.all([listListings("public"), getBusiness()]);
  const filters = { ...readFilters(params), ...lock };
  const base = applyCatalogFilters(listingsResult.data, lock);
  const options = filterOptions(base);
  const selected = applyCatalogFilters(listingsResult.data, filters);

  return (
    <div className="mx-auto grid max-w-6xl gap-4 px-4 py-5 lg:grid-cols-[16rem_1fr] lg:gap-8 lg:px-5 lg:py-14">
      <div className="hidden lg:block">
        <CatalogFilters action={pathname} filters={filters} options={options} lock={lock} />
      </div>
      <div>
        <p className="text-xs uppercase tracking-[0.18em] text-muted">Mundo Apple</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight lg:mt-3 lg:text-4xl">{title}</h1>
        <p className="mt-2 hidden max-w-2xl text-muted lg:mt-3 lg:block">{description}</p>
        <div className="mt-3 flex items-center gap-2 lg:hidden">
          <form action={pathname} method="get" className="flex min-w-0 flex-1 gap-2">
            {Object.entries(filters).map(([key, value]) =>
              key !== "q" && value ? <input key={key} type="hidden" name={key} value={value} /> : null,
            )}
            <Input name="q" defaultValue={filters.q ?? ""} placeholder="Buscar modelo" aria-label="Buscar modelo" className="h-10" />
            <Button type="submit" className="h-10 shrink-0 px-4">
              Buscar
            </Button>
          </form>
          <CatalogFilters action={pathname} filters={filters} options={options} lock={lock} />
        </div>
        <div className="mt-3 flex items-center justify-between gap-4 text-sm text-muted lg:mt-4">
          <p>{listingsResult.status === "ok" ? `${selected.length} equipos` : "Catálogo no disponible"}</p>
          <Link href={pathname} className="underline-offset-4 hover:underline">
            Limpiar
          </Link>
        </div>
        {listingsResult.status === "error" ? (
          <p role="alert" className="mt-8 rounded-[28px] border border-line px-6 py-10 text-sm">
            No se pudo cargar el catálogo. {listingsResult.message}
          </p>
        ) : null}
        {listingsResult.status !== "error" && selected.length === 0 ? (
          <p className="mt-8 rounded-[28px] border border-dashed border-line px-6 py-12 text-sm text-muted">
            {listingsResult.status === "unconfigured"
              ? "Todavía no hay una conexión con Firestore. Después de configurar Firebase y ejecutar la carga inicial, este listado muestra los equipos reales."
              : "No hay equipos con esos filtros."}
          </p>
        ) : null}
        <div className="mt-4 grid grid-cols-2 gap-3 md:mt-6 md:gap-5">
          {selected.map((listing: Listing) => (
            <ProductCard key={listing.id} item={toProductCard(listing, businessResult.data)} />
          ))}
        </div>
      </div>
    </div>
  );
}
