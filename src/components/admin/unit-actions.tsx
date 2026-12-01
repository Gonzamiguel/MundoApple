"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "sonner";

import { SaleDialog } from "@/components/admin/sale-dialog";
import { Button } from "@/components/ui";
import { isInStore, STATUS_LABEL } from "@/lib/stock";
import { archiveListingAction, registerSaleAction, updateStockAction } from "@/server/actions";
import type { Listing, StockStatus } from "@/types/domain";

const statuses: StockStatus[] = ["disponible", "reservado", "consultar", "proximo_ingreso", "oculto"];

export function UnitActions({ listing }: { listing: Listing }) {
  const router = useRouter();
  const [pending, setPending] = useState(false);
  const [saleOpen, setSaleOpen] = useState(false);

  async function run(task: () => Promise<{ ok: boolean; message: string }>) {
    setPending(true);
    const result = await task();
    setPending(false);
    if (!result.ok) toast.error(result.message);
    else toast.success(result.message);
    setSaleOpen(false);
    router.refresh();
  }

  return (
    <section className="rounded-[28px] bg-white p-5">
      <h2 className="text-lg font-semibold">En el local y en la web</h2>
      <p className="mt-2 text-xs text-muted">
        Desde esta ficha publicás el equipo, lo reservás o lo das de baja. La venta pide el precio cobrado y después queda en Vendidos.
      </p>
      {listing.stockStatus === "vendido" ? (
        <p className="mt-4 text-sm text-muted">Este equipo está vendido y sigue en el histórico. Si la venta fue un error, anulala desde Ganancia.</p>
      ) : (
        <div className="mt-4 flex flex-wrap gap-2">
          {statuses.map((status) => (
            <Button
              key={status}
              type="button"
              size="sm"
              variant={listing.stockStatus === status ? "primary" : "secondary"}
              disabled={pending || listing.stockStatus === status}
              onClick={() => void run(() => updateStockAction(listing.id, status))}
            >
              {STATUS_LABEL[status]}
            </Button>
          ))}
          {isInStore(listing) && listing.quantity > 0 ? (
            <Button type="button" size="sm" disabled={pending} onClick={() => setSaleOpen(true)}>
              Anotar venta
            </Button>
          ) : null}
          <Button type="button" size="sm" variant="ghost" disabled={pending} onClick={() => void run(() => archiveListingAction(listing.id, !listing.archived))}>
            {listing.archived ? "Restaurar" : "Archivar"}
          </Button>
        </div>
      )}
      <SaleDialog
        listing={listing}
        open={saleOpen}
        onOpenChange={setSaleOpen}
        onConfirm={(quantity, price) => void run(() => registerSaleAction(listing.id, quantity, price))}
      />
    </section>
  );
}
