import type { Metadata } from "next";

import { CatalogScreen } from "@/components/site/catalog-screen";

export const metadata: Metadata = {
  title: "Próximos ingresos",
  description: "Equipos que están por ingresar a Mundo Apple, en San Juan.",
  alternates: { canonical: "/proximos-ingresos" },
};

export default async function IncomingPage({
  searchParams,
}: {
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <CatalogScreen
      title="Próximos ingresos"
      description="Lo que se viene a Mundo Apple. El ingreso y el precio se confirman al consultar."
      pathname="/proximos-ingresos"
      params={await searchParams}
      lock={{ disponibilidad: "proximo_ingreso" }}
    />
  );
}
