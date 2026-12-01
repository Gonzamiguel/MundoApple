"use client";

import { useState } from "react";

import { Button, Dialog, DialogContent, DialogDescription, DialogTitle, Input } from "@/components/ui";
import { centsToDecimalString, formatArsFromCents, formatUsdFromCents } from "@/lib/money";
import type { Listing } from "@/types/domain";

function SaleFields({
  listing,
  onOpenChange,
  onConfirm,
}: {
  listing: Listing;
  onOpenChange: (open: boolean) => void;
  onConfirm: (quantity: number, salePrice: string) => void;
}) {
  const [salePrice, setSalePrice] = useState(() => centsToDecimalString(listing.cashArsCents));
  const [saleQty, setSaleQty] = useState("1");
  const remaining = listing.quantity - Number(saleQty || 0);

  return (
    <>
      <DialogDescription>
        {listing.modelName} ({listing.internalCode}). El precio publicado es {formatArsFromCents(listing.cashArsCents)}. Corregilo si cobraste otro importe.
      </DialogDescription>
      <div className="mt-5 grid gap-3">
        {listing.quantity > 1 ? (
          <label className="grid gap-2 text-sm">
            Unidades vendidas
            <Input type="number" min={1} max={listing.quantity} value={saleQty} onChange={(event) => setSaleQty(event.target.value)} />
          </label>
        ) : null}
        <label className="grid gap-2 text-sm">
          Precio cobrado por unidad
          <Input value={salePrice} onChange={(event) => setSalePrice(event.target.value)} />
        </label>
        <p className="text-xs text-muted">
          {listing.costUsdCents == null
            ? "Esta ficha no tiene costo. Cargalo en Costo USD. La venta figura en Ganancia, pero no entra en el total hasta que lo completes."
            : `El costo anotado es ${formatUsdFromCents(listing.costUsdCents)} por unidad.`}
          {remaining <= 0 ? " Con esta venta el equipo pasa al histórico de vendidos." : ` Van a quedar ${Math.max(remaining, 0)} en el local.`}
        </p>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <Button type="button" variant="secondary" onClick={() => onOpenChange(false)}>
          Cancelar
        </Button>
        <Button type="button" onClick={() => onConfirm(Number(saleQty), salePrice)}>
          Confirmar venta
        </Button>
      </div>
    </>
  );
}

export function SaleDialog({
  listing,
  open,
  onOpenChange,
  onConfirm,
}: {
  listing: Listing | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: (quantity: number, salePrice: string) => void;
}) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent>
        <DialogTitle>Anotar venta</DialogTitle>
        {listing ? <SaleFields key={listing.id} listing={listing} onOpenChange={onOpenChange} onConfirm={onConfirm} /> : null}
      </DialogContent>
    </Dialog>
  );
}
