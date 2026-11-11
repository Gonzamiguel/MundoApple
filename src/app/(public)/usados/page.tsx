import type { Metadata } from "next";

import { CatalogScreen } from "@/components/site/catalog-screen";

export const metadata: Metadata = {
  title: "iPhone usados en San Juan",
  description: "iPhone usados en Mundo Apple, San Juan, con batería y condición cuando fueron informadas.",
  alternates: { canonical: "/usados" },
};

export default async function UsedPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <CatalogScreen
      title="iPhone usados"
      description="Cada usado es una unidad distinta. La batería y la condición son las que cargó el negocio."
      pathname="/usados"
      params={await searchParams}
      lock={{ estado: "usado" }}
    />
  );
}
