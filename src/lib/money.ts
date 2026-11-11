import type { FinancingInstallment, InstallmentCount } from "@/types/domain";

/** Convierte un decimal con punto (`187120.15`) a centavos enteros, sin usar punto flotante. */
export function decimalStringToCents(input: string): number {
  const negative = input.trim().startsWith("-");
  const unsigned = input.trim().replace(/^-/, "");
  const [wholeRaw, fractionRaw = ""] = unsigned.split(".");
  const whole = wholeRaw.replace(/\D/g, "") || "0";
  const fraction = `${fractionRaw.replace(/\D/g, "")}00`.slice(0, 2);
  const cents = Number(whole) * 100 + Number(fraction);
  if (!Number.isSafeInteger(cents)) {
    throw new Error("El importe excede el rango seguro.");
  }
  return negative ? -cents : cents;
}

/**
 * Acepta importes en formato es-AR (`1.166.250,50`) o decimal simple (`1166250.50`).
 * No usa el punto como separador de miles y decimal al mismo tiempo de forma ambigua:
 * si hay punto y coma, el punto es de miles.
 */
export function parseLooseDecimalToCents(input: string): number | null {
  const trimmed = input
    .trim()
    .replace(/\s/g, "")
    .replace(/\$/g, "")
    .replace(/ARS/gi, "")
    .replace(/USD/gi, "");
  if (!trimmed) return null;

  let normalized = trimmed;
  if (normalized.includes(",") && normalized.includes(".")) {
    normalized = normalized.replace(/\./g, "").replace(",", ".");
  } else if (normalized.includes(",")) {
    normalized = normalized.replace(",", ".");
  }

  if (!/^\d+(\.\d+)?$/.test(normalized)) return null;
  return decimalStringToCents(normalized);
}

export function formatGrouped(value: number) {
  const sign = value < 0 ? "-" : "";
  const digits = String(Math.abs(value));
  const grouped = digits.replace(/\B(?=(\d{3})+(?!\d))/g, ".");
  return `${sign}${grouped}`;
}

export function formatArsFromCents(cents: number) {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  const body = formatGrouped(whole);
  if (fraction === 0) return `${sign}$${body}`;
  return `${sign}$${body},${String(fraction).padStart(2, "0")}`;
}

export function formatUsdFromCents(cents: number) {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  const body = formatGrouped(whole);
  if (fraction === 0) return `${sign}USD ${body}`;
  return `${sign}USD ${body},${String(fraction).padStart(2, "0")}`;
}

export function centsToFormAmount(cents: number) {
  const absolute = Math.abs(cents);
  const whole = Math.floor(absolute / 100);
  const fraction = absolute % 100;
  if (fraction === 0) return String(whole);
  return `${whole},${String(fraction).padStart(2, "0")}`;
}

export function centsToDecimalString(cents: number) {
  const sign = cents < 0 ? "-" : "";
  const absolute = Math.abs(cents);
  return `${sign}${Math.floor(absolute / 100)}.${String(absolute % 100).padStart(2, "0")}`;
}

export function formatInstallment(count: number, amountCents: number) {
  return `${count} cuotas de ${formatArsFromCents(amountCents)}`;
}

/**
 * Cotización escalada: 155500 representa 1555,00 ARS por USD.
 * Precio efectivo en centavos = USD en centavos × cotización / 100.
 */
export function cashArsCentsFromUsd(usdCents: number, usdRateScaled: number) {
  return Math.round((usdCents * usdRateScaled) / 100);
}

/** Recargo comercial en puntos básicos. 2100 = 21 %. No representa una etiqueta impositiva. */
export function listArsCentsFromCash(cashArsCents: number, surchargeBps: number) {
  return Math.round((cashArsCents * (10_000 + surchargeBps)) / 10_000);
}

export function computeAutomaticPrices(
  usdCents: number,
  usdRateScaled: number,
  surchargeBps: number,
) {
  const cashArsCents = cashArsCentsFromUsd(usdCents, usdRateScaled);
  const listArsCents = listArsCentsFromCash(cashArsCents, surchargeBps);
  return { cashArsCents, listArsCents };
}

export function pricesMatchFormula(
  usdCents: number,
  cashArsCents: number,
  listArsCents: number,
  usdRateScaled: number,
  surchargeBps: number,
) {
  const expected = computeAutomaticPrices(usdCents, usdRateScaled, surchargeBps);
  return (
    Math.abs(expected.cashArsCents - cashArsCents) <= 1 &&
    Math.abs(expected.listArsCents - listArsCents) <= 1
  );
}

export function financingTotals(amountCents: number, count: number, cashArsCents: number) {
  const totalCents = amountCents * count;
  return {
    totalCents,
    differenceCents: totalCents - cashArsCents,
  };
}

export function installmentAmountFromRate(
  cashArsCents: number,
  count: number,
  rateBps: number,
) {
  if (count <= 0) return 0;
  const financed = Math.round((cashArsCents * (10_000 + rateBps)) / 10_000);
  return Math.round(financed / count);
}

export function applyGlobalRates(
  financing: FinancingInstallment[],
  cashArsCents: number,
  plans: { count: InstallmentCount; enabled: boolean; globalRateBps: number | null }[],
  recalculate: boolean,
): FinancingInstallment[] {
  return financing.map((plan) => {
    const setting = plans.find((item) => item.count === plan.count);
    const enabled = setting ? setting.enabled : plan.enabled;
    if (!recalculate || setting?.globalRateBps == null || plan.mode === "manual") {
      return { ...plan, enabled };
    }
    return {
      ...plan,
      enabled,
      mode: "calculated",
      amountCents: installmentAmountFromRate(cashArsCents, plan.count, setting.globalRateBps),
    };
  });
}

export const DEFAULT_USD_RATE_SCALED = 155_500;
export const DEFAULT_SURCHARGE_BPS = 2_100;
