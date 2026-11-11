import { decimalStringToCents } from "@/lib/money";
import { stripAccents } from "@/lib/text";
import type { StockStatus } from "@/types/domain";

export interface InventoryRow {
  id: string;
  model: string;
  storageGb: number;
  color: string | null;
  batteryPercent: number | null;
  aesthetic: string;
  condition: "nuevo" | "usado";
  usdCents: number;
  listArsCents: number;
  cashArsCents: number;
  installments: Record<3 | 6 | 9 | 12, number>;
  stockStatus: StockStatus;
  lineNumber: number;
}

export interface InvalidInventoryRow {
  lineNumber: number;
  raw: string;
  reason: string;
}

export interface CsvParseResult {
  rows: InventoryRow[];
  invalid: InvalidInventoryRow[];
}

const POSITIONAL_COLUMNS = [
  "id",
  "modelo",
  "gb",
  "color",
  "bateria",
  "condicion",
  "usd",
  "precio_lista_ars",
  "efectivo_ars",
  "cuota_3",
  "cuota_6",
  "cuota_9",
  "cuota_12",
  "disponibilidad",
] as const;

export function splitDelimitedLine(line: string, delimiter: string) {
  const cells: string[] = [];
  let current = "";
  let quoted = false;

  for (let index = 0; index < line.length; index += 1) {
    const char = line[index];
    if (char === '"') {
      if (quoted && line[index + 1] === '"') {
        current += '"';
        index += 1;
      } else {
        quoted = !quoted;
      }
      continue;
    }
    if (char === delimiter && !quoted) {
      cells.push(current.trim());
      current = "";
      continue;
    }
    current += char;
  }

  cells.push(current.trim());
  return cells;
}

function detectDelimiter(headerLine: string) {
  const scores = [";", ",", "\t"].map((delimiter) => ({
    delimiter,
    count: splitDelimitedLine(headerLine, delimiter).length,
  }));
  scores.sort((a, b) => b.count - a.count);
  return scores[0]?.delimiter ?? ";";
}

function normalizeKey(value: string) {
  return stripAccents(value).toLowerCase().replace(/[^a-z0-9]+/g, "");
}

function statusFromCell(value: string): StockStatus | null {
  const key = normalizeKey(value);
  if (key === "disponible") return "disponible";
  if (key === "consultar") return "consultar";
  if (key === "proximamente" || key === "proximoingreso") return "proximo_ingreso";
  if (key === "reservado") return "reservado";
  if (key === "vendido") return "vendido";
  if (key === "oculto") return "oculto";
  return null;
}

function aestheticLabel(value: string) {
  const key = normalizeKey(value);
  if (key === "detalleestetico") return "Detalle estético";
  if (key === "bueno") return "Bueno";
  if (key === "excelente") return "Excelente";
  if (key === "nuevo") return "Nuevo";
  return value.trim();
}

function parseMoney(value: string) {
  const trimmed = value.trim();
  if (!trimmed) return null;
  const normalized = trimmed.replace(",", ".");
  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  return decimalStringToCents(normalized);
}

export function parseInventoryCsv(source: string): CsvParseResult {
  const lines = source
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .map((line) => line.trim())
    .filter((line) => line.length > 0);

  if (lines.length === 0) return { rows: [], invalid: [] };

  const delimiter = detectDelimiter(lines[0]);
  const firstCells = splitDelimitedLine(lines[0], delimiter).map(normalizeKey);
  const hasHeader = firstCells.includes("modelo") && (firstCells.includes("id") || firstCells.includes("usd"));
  const header = hasHeader ? firstCells : [...POSITIONAL_COLUMNS];
  const dataLines = hasHeader ? lines.slice(1) : lines;

  const rows: InventoryRow[] = [];
  const invalid: InvalidInventoryRow[] = [];

  dataLines.forEach((line, index) => {
    const lineNumber = hasHeader ? index + 2 : index + 1;
    const cells = splitDelimitedLine(line, delimiter);
    const record: Record<string, string> = {};
    header.forEach((column, cellIndex) => {
      record[column] = cells[cellIndex] ?? "";
    });

    const id = (record.id || "").trim();
    const model = (record.modelo || "").trim();
    if (!id || !model) {
      invalid.push({
        lineNumber,
        raw: line,
        reason: "La fila no tiene identificador y modelo. Se omitió.",
      });
      return;
    }

    const storage = Number((record.gb || "").trim());
    if (!Number.isInteger(storage) || storage <= 0) {
      invalid.push({ lineNumber, raw: line, reason: "La capacidad no es válida." });
      return;
    }

    const conditionCell = record.condicion || "";
    const isNew = normalizeKey(conditionCell) === "nuevo";
    const usdCents = parseMoney(record.usd || "");
    const listArsCents = parseMoney(record.precio_lista_ars || record.preciolistaars || "");
    const cashArsCents = parseMoney(record.efectivo_ars || record.efectivoars || "");
    const cuota3 = parseMoney(record.cuota_3 || record.cuota3 || "");
    const cuota6 = parseMoney(record.cuota_6 || record.cuota6 || "");
    const cuota9 = parseMoney(record.cuota_9 || record.cuota9 || "");
    const cuota12 = parseMoney(record.cuota_12 || record.cuota12 || "");
    const stockStatus = statusFromCell(record.disponibilidad || "");

    if (
      usdCents == null ||
      listArsCents == null ||
      cashArsCents == null ||
      cuota3 == null ||
      cuota6 == null ||
      cuota9 == null ||
      cuota12 == null ||
      !stockStatus
    ) {
      invalid.push({ lineNumber, raw: line, reason: "Faltan precios o la disponibilidad no se reconoce." });
      return;
    }

    const batteryRaw = (record.bateria || "").trim();
    let batteryPercent: number | null = null;
    if (!isNew && batteryRaw) {
      const battery = Number(batteryRaw);
      if (!Number.isInteger(battery) || battery < 0 || battery > 100) {
        invalid.push({ lineNumber, raw: line, reason: "El porcentaje de batería no es válido." });
        return;
      }
      batteryPercent = battery;
    }

    const color = (record.color || "").trim();

    rows.push({
      id,
      model,
      storageGb: storage,
      color: color || null,
      batteryPercent,
      aesthetic: aestheticLabel(conditionCell),
      condition: isNew ? "nuevo" : "usado",
      usdCents,
      listArsCents,
      cashArsCents,
      installments: { 3: cuota3, 6: cuota6, 9: cuota9, 12: cuota12 },
      stockStatus,
      lineNumber,
    });
  });

  return { rows, invalid };
}
