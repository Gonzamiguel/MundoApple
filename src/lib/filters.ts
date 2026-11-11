import { stripAccents } from "@/lib/text";
import type { Listing, StockStatus } from "@/types/domain";

export interface CatalogFilters {
  q?: string;
  familia?: string;
  linea?: string;
  estado?: "nuevo" | "usado";
  capacidad?: string;
  color?: string;
  precioMin?: string;
  precioMax?: string;
  bateriaMin?: string;
  disponibilidad?: string;
  orden?: "precio_asc" | "precio_desc" | "novedades" | "tienda";
}

function searchable(listing: Listing) {
  return stripAccents(
    [listing.title, listing.modelName, listing.family, listing.colorName ?? "", listing.internalCode, String(listing.storageGb)]
      .join(" ")
      .toLowerCase(),
  );
}

function parseAmount(value: string | undefined) {
  if (!value?.trim()) return null;
  const digits = value.replace(/\./g, "").replace(",", ".").replace(/[^\d.]/g, "");
  const amount = Number(digits);
  if (!Number.isFinite(amount)) return null;
  return Math.round(amount * 100);
}

export function applyCatalogFilters(listings: Listing[], filters: CatalogFilters) {
  const query = stripAccents((filters.q ?? "").trim().toLowerCase());
  const minPrice = parseAmount(filters.precioMin);
  const maxPrice = parseAmount(filters.precioMax);
  const minBattery = filters.bateriaMin ? Number(filters.bateriaMin) : null;

  const filtered = listings.filter((listing) => {
    if (query && !searchable(listing).includes(query)) return false;
    if (filters.familia && listing.family !== filters.familia) return false;
    if (filters.linea && listing.line !== filters.linea) return false;
    if (filters.estado && listing.condition !== filters.estado) return false;
    if (filters.capacidad && String(listing.storageGb) !== filters.capacidad) return false;
    if (filters.color) {
      const color = listing.colorName ?? "Color a confirmar";
      if (color !== filters.color) return false;
    }
    if (minPrice != null && listing.cashArsCents < minPrice) return false;
    if (maxPrice != null && listing.cashArsCents > maxPrice) return false;
    if (minBattery != null && Number.isFinite(minBattery)) {
      if (listing.condition !== "usado" || listing.batteryPercent == null || listing.batteryPercent < minBattery) {
        return false;
      }
    }
    if (filters.disponibilidad && listing.stockStatus !== filters.disponibilidad) return false;
    return true;
  });

  const sorted = [...filtered];
  if (filters.orden === "precio_asc") {
    sorted.sort((a, b) => a.cashArsCents - b.cashArsCents);
  } else if (filters.orden === "precio_desc") {
    sorted.sort((a, b) => b.cashArsCents - a.cashArsCents);
  } else if (filters.orden === "novedades") {
    sorted.sort((a, b) => b.updatedAt.localeCompare(a.updatedAt));
  } else {
    sorted.sort((a, b) => a.priority - b.priority || a.internalCode.localeCompare(b.internalCode));
  }
  return sorted;
}

export function filterOptions(listings: Listing[]) {
  const families = unique(listings.map((item) => item.family));
  const lines = unique(listings.map((item) => item.line));
  const capacities = unique(listings.map((item) => String(item.storageGb))).sort((a, b) => Number(a) - Number(b));
  const colors = unique(listings.map((item) => item.colorName ?? "Color a confirmar"));
  const statuses = unique(listings.map((item) => item.stockStatus)) as StockStatus[];
  const hasUsedBattery = listings.some((item) => item.condition === "usado" && item.batteryPercent != null);
  const hasNew = listings.some((item) => item.condition === "nuevo");
  const hasUsed = listings.some((item) => item.condition === "usado");
  return { families, lines, capacities, colors, statuses, hasUsedBattery, hasNew, hasUsed };
}

function unique(values: string[]) {
  return [...new Set(values.filter(Boolean))].sort((a, b) => a.localeCompare(b, "es"));
}

export function readFilters(params: Record<string, string | string[] | undefined>): CatalogFilters {
  const read = (key: string) => {
    const value = params[key];
    return Array.isArray(value) ? value[0] : value;
  };
  const orden = read("orden");
  return {
    q: read("q"),
    familia: read("familia"),
    linea: read("linea"),
    estado: read("estado") === "nuevo" || read("estado") === "usado" ? (read("estado") as "nuevo" | "usado") : undefined,
    capacidad: read("capacidad"),
    color: read("color"),
    precioMin: read("precioMin"),
    precioMax: read("precioMax"),
    bateriaMin: read("bateriaMin"),
    disponibilidad: read("disponibilidad"),
    orden:
      orden === "precio_asc" || orden === "precio_desc" || orden === "novedades" || orden === "tienda"
        ? orden
        : undefined,
  };
}
