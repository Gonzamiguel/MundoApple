import Link from "next/link";

import { PricingEditor } from "@/components/admin/editors";
import { formatArsFromCents, formatUsdFromCents } from "@/lib/money";
import { getPricing, listListings } from "@/lib/firebase/store";

export default async function PricingPage() {
  const [pricing, listings] = await Promise.all([getPricing(), listListings("admin")]);
  return (
    <div className="grid gap-6">
      <div>
        <h1 className="text-3xl font-semibold tracking-tight">Precios y financiación</h1>
        <p className="mt-2 max-w-2xl text-sm text-muted">Cambiá la cotización y el recargo. Las cuotas importadas conservan el importe de cada cuota.</p>
      </div>
      <PricingEditor pricing={pricing.data} />
      <div className="overflow-x-auto rounded-[28px] bg-white">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="text-xs uppercase text-muted">
            <tr>
              <th className="px-4 py-3">Equipo</th>
              <th className="px-4 py-3">USD</th>
              <th className="px-4 py-3">Efectivo</th>
              <th className="px-4 py-3">Lista</th>
              <th className="px-4 py-3">Modo</th>
            </tr>
          </thead>
          <tbody>
            {listings.data.filter((item) => !item.archived).map((listing) => (
              <tr key={listing.id} className="border-t border-line">
                <td className="px-4 py-3">
                  <Link href={`/admin/productos/${listing.id}`} className="hover:underline">{listing.modelName}</Link>
                  <p className="text-xs text-muted">{listing.internalCode}</p>
                </td>
                <td className="px-4 py-3">{formatUsdFromCents(listing.priceUsdCents)}</td>
                <td className="px-4 py-3">{formatArsFromCents(listing.cashArsCents)}</td>
                <td className="px-4 py-3">{formatArsFromCents(listing.listArsCents)}</td>
                <td className="px-4 py-3">{listing.priceMode === "automatico" ? "Automático" : "Manual"}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
