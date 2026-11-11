import type { Metadata } from "next";

import { CatalogScreen } from "@/components/site/catalog-screen";

export const metadata: Metadata = {
  title: "Catálogo de iPhone",
  description: "Explorá iPhone nuevos y usados en Mundo Apple, San Juan. Filtrá por modelo, capacidad, color, batería y precio.",
  alternates: { canonical: "/catalogo" },
};

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  const params = await searchParams;
  return (
    <CatalogScreen
      title="Catálogo"
      description="Todos los equipos publicados por Mundo Apple. Los precios y la disponibilidad se confirman al consultar."
      pathname="/catalogo"
      params={params}
    />
  );
}
