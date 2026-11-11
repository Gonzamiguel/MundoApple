import { ImportWizard } from "@/components/admin/import-wizard";
import { listListings } from "@/lib/firebase/store";

export default async function ImportPage() {
  const listings = await listListings("admin");
  return (
    <div className="grid gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Importar lista</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">
          El archivo usa las columnas de la planilla: id, modelo, gb, color, batería, condición, usd, precio de lista, efectivo y cuotas.
          Revisá la vista previa antes de confirmar. Una fila sin modelo se descarta.
        </p>
      </div>
      <ImportWizard existingIds={listings.data.map((item) => item.id)} />
    </div>
  );
}
