import type { Listing, StockStatus } from "@/types/domain";

export const STATUS_LABEL: Record<StockStatus, string> = {
  disponible: "Disponible",
  reservado: "Reservado",
  vendido: "Vendido",
  proximo_ingreso: "Próximo ingreso",
  consultar: "Consultar disponibilidad",
  oculto: "Oculto",
};

export function isPubliclyAvailable(listing: Pick<Listing, "published" | "archived" | "stockStatus" | "quantity">) {
  return (
    listing.published &&
    !listing.archived &&
    listing.stockStatus === "disponible" &&
    listing.quantity > 0
  );
}

export function publicAvailability(listing: Pick<Listing, "stockStatus" | "quantity">): {
  label: string;
  tone: "available" | "pending" | "unavailable";
} {
  if (listing.stockStatus === "vendido") return { label: "Vendido", tone: "unavailable" };
  if (listing.stockStatus === "oculto") return { label: "Oculto", tone: "unavailable" };
  if (listing.stockStatus === "reservado") return { label: "Reservado", tone: "pending" };
  if (listing.stockStatus === "proximo_ingreso") return { label: "Próximo ingreso", tone: "pending" };
  if (listing.stockStatus === "consultar" || listing.quantity <= 0) {
    return { label: "Consultar disponibilidad", tone: "pending" };
  }
  return { label: "Disponible", tone: "available" };
}

export function isInStore(listing: Pick<Listing, "archived" | "stockStatus">) {
  return !listing.archived && listing.stockStatus !== "vendido";
}

export function isVisibleOnPublicSite(
  listing: Pick<Listing, "published" | "archived" | "stockStatus">,
) {
  return listing.published && !listing.archived && listing.stockStatus !== "oculto";
}

export function transitionStock(
  listing: Listing,
  status: StockStatus,
  now: string,
): { listing: Listing; summary: string } | { error: string } {
  if (listing.quantity < 0) return { error: "La cantidad no puede ser negativa." };

  let quantity = listing.quantity;
  let soldAt = listing.soldAt;

  if (status === "vendido") {
    quantity = 0;
    soldAt = listing.soldAt ?? now;
  }

  if (listing.stockStatus === "vendido" && status !== "vendido") {
    soldAt = null;
    if (quantity === 0) quantity = 1;
  }

  if (quantity < 0) return { error: "La cantidad no puede ser negativa." };

  const next: Listing = {
    ...listing,
    stockStatus: status,
    quantity,
    soldAt,
    updatedAt: now,
  };

  return {
    listing: next,
    summary: `Stock de ${listing.internalCode}: ${listing.stockStatus} → ${status}. Cantidad ${quantity}.`,
  };
}

export function changeQuantity(listing: Listing, quantity: number, now: string): { listing: Listing; summary: string } | { error: string } {
  if (!Number.isInteger(quantity) || quantity < 0) {
    return { error: "La cantidad no puede ser negativa." };
  }
  return {
    listing: { ...listing, quantity, updatedAt: now },
    summary: `Cantidad de ${listing.internalCode}: ${listing.quantity} → ${quantity}.`,
  };
}
