import { BusinessEditor } from "@/components/admin/editors";
import { getBusiness } from "@/lib/firebase/store";

export default async function SettingsPage() {
  const business = await getBusiness();
  return (
    <div className="grid max-w-3xl gap-5">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Configuración</h1>
        <p className="mt-2 text-sm text-muted">No completes un teléfono, un domicilio ni una garantía si todavía no los querés publicar.</p>
      </div>
      <BusinessEditor business={business.data} />
    </div>
  );
}
