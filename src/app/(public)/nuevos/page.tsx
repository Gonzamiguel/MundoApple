import type { Metadata } from "next";

import { CatalogScreen } from "@/components/site/catalog-screen";

export const metadata: Metadata = {
  title: "iPhone nuevos en San Juan",
  description: "iPhone nuevos publicados por Mundo Apple en San Juan. Consultá disponibilidad antes de coordinar.",
  alternates: { canonical: "/nuevos" },
};

export default async function NewPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <CatalogScreen
      title="iPhone nuevos"
      description="Equipos nuevos publicados por el negocio. Si la cantidad no está confirmada, la ficha lo indica."
      pathname="/nuevos"
      params={await searchParams}
      lock={{ estado: "nuevo" }}
    />
  );
}
