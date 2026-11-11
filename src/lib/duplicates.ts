import type { InventoryRow } from "@/lib/csv";

export interface UnitIdentity {
  id: string;
  model: string;
  storageGb: number;
  color: string | null;
  batteryPercent: number | null;
  condition: "nuevo" | "usado";
  usdCents: number;
  aesthetic: string;
}

export function unitFingerprint(unit: UnitIdentity) {
  return [
    unit.model.trim().toLowerCase(),
    unit.storageGb,
    (unit.color ?? "").trim().toLowerCase(),
    unit.batteryPercent ?? "sin-bateria",
    unit.condition,
    unit.usdCents,
    unit.aesthetic.trim().toLowerCase(),
  ].join("|");
}

export function isSameCommercialUnit(left: UnitIdentity, right: UnitIdentity) {
  return left.id === right.id || unitFingerprint(left) === unitFingerprint(right);
}

export function findRepeatedIds(rows: { id: string }[]) {
  const counts = new Map<string, number>();
  rows.forEach((row) => counts.set(row.id, (counts.get(row.id) ?? 0) + 1));
  return [...counts.entries()].filter(([, count]) => count > 1).map(([id]) => id);
}

export function classifyImport(rows: InventoryRow[], existingIds: string[]) {
  const repeated = new Set(findRepeatedIds(rows));
  const existing = new Set(existingIds);
  return rows.map((row) => {
    if (repeated.has(row.id)) {
      return { row, action: "invalid" as const, reason: "El identificador está repetido en el archivo." };
    }
    if (existing.has(row.id)) {
      return { row, action: "duplicate" as const, reason: "Ya existe una publicación con este identificador." };
    }
    return { row, action: "create" as const, reason: "Publicación nueva." };
  });
}

export function seedDecision(exists: boolean, force: boolean): "skip" | "write" {
  if (exists && !force) return "skip";
  return "write";
}
