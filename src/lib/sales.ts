import type { DeviceCondition, Listing, SaleRecord } from "@/types/domain";

export function nextUnitCode(existingCodes: string[], condition: DeviceCondition) {
  const prefix = condition === "nuevo" ? "N" : "U";
  const pattern = new RegExp(`^${prefix}(\\d+)$`, "i");
  const highest = existingCodes.reduce((max, code) => {
    const match = pattern.exec(code.trim());
    return match ? Math.max(max, Number(match[1])) : max;
  }, 0);
  return `${prefix}${String(highest + 1).padStart(3, "0")}`;
}

export function applySale(
  listing: Listing,
  input: { quantity: number; unitSaleArsCents: number; now: string },
): { listing: Listing; sale: Omit<SaleRecord, "id" | "actor"> } | { error: string } {
  if (!Number.isInteger(input.quantity) || input.quantity < 1) {
    return { error: "Indicá cuántas unidades se vendieron." };
  }
  if (listing.archived) return { error: "El equipo está archivado." };
  if (listing.stockStatus === "vendido" || listing.quantity < 1) {
    return { error: "Este equipo no tiene unidades para vender. Cargá la cantidad antes de anotar la venta." };
  }
  if (input.quantity > listing.quantity) return { error: "No hay tantas unidades disponibles." };
  if (!Number.isInteger(input.unitSaleArsCents) || input.unitSaleArsCents < 0) {
    return { error: "El precio cobrado no es válido." };
  }

  const quantity = listing.quantity - input.quantity;
  const soldOut = quantity === 0;
  return {
    listing: {
      ...listing,
      quantity,
      stockStatus: soldOut ? "vendido" : listing.stockStatus,
      soldAt: soldOut ? input.now : listing.soldAt,
      updatedAt: input.now,
    },
    sale: {
      listingId: listing.id,
      internalCode: listing.internalCode,
      modelName: listing.modelName,
      storageGb: listing.storageGb,
      colorName: listing.colorName,
      quantity: input.quantity,
      unitCostArsCents: listing.costArsCents,
      unitSaleArsCents: input.unitSaleArsCents,
      soldAt: input.now,
      voided: false,
    },
  };
}

export function restoreVoidedSale(listing: Listing, sale: Pick<SaleRecord, "quantity">, now: string): Listing {
  const quantity = listing.quantity + sale.quantity;
  const backInStore = listing.stockStatus === "vendido";
  return {
    ...listing,
    quantity,
    stockStatus: backInStore ? "disponible" : listing.stockStatus,
    soldAt: backInStore ? null : listing.soldAt,
    updatedAt: now,
  };
}

export function lineProfit(sale: Pick<SaleRecord, "quantity" | "unitCostArsCents" | "unitSaleArsCents">) {
  if (sale.unitCostArsCents == null) return null;
  return (sale.unitSaleArsCents - sale.unitCostArsCents) * sale.quantity;
}

export function profitTotals(sales: Pick<SaleRecord, "quantity" | "unitCostArsCents" | "unitSaleArsCents" | "voided">[]) {
  const active = sales.filter((sale) => !sale.voided);
  let cost = 0;
  let revenue = 0;
  let profit = 0;
  let pending = 0;
  for (const sale of active) {
    const result = lineProfit(sale);
    if (result == null || sale.unitCostArsCents == null) {
      pending += 1;
      continue;
    }
    cost += sale.unitCostArsCents * sale.quantity;
    revenue += sale.unitSaleArsCents * sale.quantity;
    profit += result;
  }
  return { cost, revenue, profit, pending, complete: active.length - pending };
}
