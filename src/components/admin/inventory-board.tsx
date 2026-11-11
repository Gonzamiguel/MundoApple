"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { toast } from "sonner";

import { ListControls } from "@/components/admin/list-controls";
import { Badge, Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input } from "@/components/ui";
import { centsToDecimalString, formatArsFromCents, formatUsdFromCents } from "@/lib/money";
import { matchesListingQuery, pageOf, sortNewest } from "@/lib/paging";
import { STATUS_LABEL } from "@/lib/stock";
import { archiveListingAction, registerSaleAction, updateQuantityAction, updateStockAction } from "@/server/actions";
import type { Listing, StockStatus } from "@/types/domain";

const flow: StockStatus[] = ["disponible", "reservado", "vendido", "consultar", "proximo_ingreso", "oculto"];

export function InventoryBoard({ listings }: { listings: Listing[] }) {
  const router = useRouter();
  const [pending, setPending] = useState<string | null>(null);
  const [soldTarget, setSoldTarget] = useState<Listing | null>(null);
  const [salePrice, setSalePrice] = useState("");
  const [saleQty, setSaleQty] = useState("1");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const filtered = sortNewest(listings.filter((item) => matchesListingQuery(item, query)));
  const view = pageOf(filtered, page);

  async function run(id: string, task: () => Promise<{ ok: boolean; message: string }>) {
    setPending(id);
    const result = await task();
    setPending(null);
    if (!result.ok) toast.error(result.message);
    else toast.success(result.message);
    setSoldTarget(null);
    router.refresh();
  }

  function openSale(listing: Listing) {
    if (listing.quantity < 1) {
      toast.error("Este equipo no tiene unidades. Cargá la cantidad antes de anotar la venta.");
      return;
    }
    setSoldTarget(listing);
    setSalePrice(centsToDecimalString(listing.cashArsCents));
    setSaleQty("1");
  }

  const remaining = soldTarget ? soldTarget.quantity - Number(saleQty || 0) : 0;

  return (
    <>
      <ListControls
        query={query}
        onQuery={(value) => {
          setQuery(value);
          setPage(1);
        }}
        page={view.page}
        pages={view.pages}
        total={view.total}
        onPage={setPage}
      />
      <div className="overflow-x-auto rounded-[28px] bg-white">
        <table className="w-full min-w-[860px] text-left text-sm">
          <thead className="text-xs uppercase tracking-wide text-muted">
            <tr>
              <th className="px-4 py-3 font-medium">Equipo</th>
              <th className="px-4 py-3 font-medium">Precio</th>
              <th className="px-4 py-3 font-medium">Estado</th>
              <th className="px-4 py-3 font-medium">Cantidad</th>
              <th className="px-4 py-3 font-medium">Acciones</th>
            </tr>
          </thead>
          <tbody>
            {view.items.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-muted">No hay equipos en el local con ese código o modelo.</td>
              </tr>
            ) : null}
            {view.items.map((listing) => (
              <tr key={listing.id} className="border-t border-line align-top">
                <td className="px-4 py-4">
                  <p className="font-medium">{listing.modelName}</p>
                  <p className="text-muted">
                    {listing.internalCode} · {listing.storageGb} GB · {listing.colorName ?? "Color a confirmar"}
                  </p>
                  {!listing.stockValidated ? <Badge className="mt-2">Stock sin validar</Badge> : null}
                  {listing.archived ? <Badge className="mt-2">Archivado</Badge> : null}
                </td>
                <td className="px-4 py-4">{formatArsFromCents(listing.cashArsCents)}</td>
                <td className="px-4 py-4">{STATUS_LABEL[listing.stockStatus]}</td>
                <td className="px-4 py-4">
                  <form
                    className="flex gap-2"
                    onSubmit={(event) => {
                      event.preventDefault();
                      const quantity = Number(new FormData(event.currentTarget).get("quantity"));
                      void run(listing.id, () => updateQuantityAction(listing.id, quantity));
                    }}
                  >
                    <Input name="quantity" type="number" min={0} defaultValue={listing.quantity} className="h-9 w-20" />
                    <Button type="submit" size="sm" variant="secondary" disabled={pending === listing.id}>
                      Ok
                    </Button>
                  </form>
                </td>
                <td className="px-4 py-4">
                  <div className="flex flex-wrap gap-2">
                    {flow.map((status) => (
                      <Button
                        key={status}
                        type="button"
                        size="sm"
                        variant={listing.stockStatus === status ? "primary" : "secondary"}
                        disabled={pending === listing.id || listing.stockStatus === status}
                        onClick={() => {
                          if (status === "vendido") openSale(listing);
                          else void run(listing.id, () => updateStockAction(listing.id, status));
                        }}
                      >
                        {STATUS_LABEL[status]}
                      </Button>
                    ))}
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      onClick={() => void run(listing.id, () => archiveListingAction(listing.id, !listing.archived))}
                    >
                      {listing.archived ? "Restaurar" : "Archivar"}
                    </Button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <Dialog open={Boolean(soldTarget)} onOpenChange={(open) => !open && setSoldTarget(null)}>
        <DialogContent>
          <DialogTitle>Anotar venta</DialogTitle>
          <DialogDescription>
            {soldTarget
              ? `${soldTarget.modelName} (${soldTarget.internalCode}). El precio publicado es ${formatArsFromCents(soldTarget.cashArsCents)}. Corregilo si cobraste otro importe.`
              : ""}
          </DialogDescription>
          <div className="mt-5 grid gap-3">
            {soldTarget && soldTarget.quantity > 1 ? (
              <label className="grid gap-2 text-sm">
                Unidades vendidas
                <Input type="number" min={1} max={soldTarget.quantity} value={saleQty} onChange={(event) => setSaleQty(event.target.value)} />
              </label>
            ) : null}
            <label className="grid gap-2 text-sm">
              Precio cobrado por unidad
              <Input value={salePrice} onChange={(event) => setSalePrice(event.target.value)} />
            </label>
            <p className="text-xs text-muted">
              {soldTarget?.costUsdCents == null
                ? "Esta ficha no tiene costo. Cargalo en el producto, en Costo USD. La venta figura en Ganancia, pero no entra en el total hasta que lo completes."
                : `El costo anotado es ${formatUsdFromCents(soldTarget.costUsdCents)} por unidad.`}
              {remaining <= 0 ? " Con esta venta el equipo sale del inventario." : ` Van a quedar ${Math.max(remaining, 0)} en el local.`}
            </p>
          </div>
          <div className="mt-6 flex justify-end gap-2">
            <Button type="button" variant="secondary" onClick={() => setSoldTarget(null)}>
              Cancelar
            </Button>
            <Button
              type="button"
              onClick={() =>
                soldTarget && void run(soldTarget.id, () => registerSaleAction(soldTarget.id, Number(saleQty), salePrice))
              }
            >
              Confirmar venta
            </Button>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
