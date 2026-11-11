import { describe, expect, it } from "vitest";

import { INITIAL_INVENTORY_CSV } from "@/data/initial-inventory";
import { rowToListing } from "@/features/catalog/map-listing";
import { emptyListingForm, formValuesToListing } from "@/features/catalog/form-listing";
import { listingFormSchema } from "@/lib/validation/listing";
import { isAdminClaim, isSameOrigin } from "@/lib/auth-claims";
import { parseInventoryCsv } from "@/lib/csv";
import { classifyImport, findRepeatedIds, isSameCommercialUnit, seedDecision } from "@/lib/duplicates";
import { applyCatalogFilters } from "@/lib/filters";
import {
  cashArsCentsFromUsd,
  computeAutomaticPrices,
  decimalStringToCents,
  formatArsFromCents,
  formatInstallment,
  listArsCentsFromCash,
} from "@/lib/money";
import { pageOf } from "@/lib/paging";
import { applySale, lineProfit, nextUnitCode, profitTotals, restoreVoidedSale } from "@/lib/sales";
import { isInStore, isPubliclyAvailable, transitionStock } from "@/lib/stock";
import { buildInquiryMessage, buildInstallmentInquiry, buildWhatsAppUrl } from "@/lib/whatsapp";

const parsed = parseInventoryCsv(INITIAL_INVENTORY_CSV);

describe("precios", () => {
  it("convierte el dólar de la planilla a pesos sin perder centavos", () => {
    expect(cashArsCentsFromUsd(26_000, 155_500)).toBe(40_430_000);
    expect(formatArsFromCents(40_430_000)).toBe("$404.300");
    expect(listArsCentsFromCash(40_430_000, 2_100)).toBe(48_920_300);
    const saved = formValuesToListing(
      {
        ...emptyListingForm(),
        id: "U100",
        modelName: "iPhone 12",
        family: "iPhone 12",
        storageGb: 128,
        colorName: "Azul",
        aestheticCondition: "Bueno",
        title: "iPhone 12",
        slug: "iphone-12-128gb-azul-u100",
        shortDescription: "Equipo usado.",
        description: "Equipo usado publicado por Mundo Apple.",
        seoTitle: "iPhone 12",
        seoDescription: "Consultá este iPhone 12.",
        priceUsd: "260",
        costUsd: "200",
        cashArs: "1",
        listArs: "1",
        cuota3: "1",
        cuota6: "1",
        cuota9: "1",
        cuota12: "1",
      },
      null,
      "2026-11-10T00:00:00.000Z",
      155_500,
    );
    expect(saved.costUsdCents).toBe(20_000);
    expect(saved.costArsCents).toBe(31_100_000);
    expect(computeAutomaticPrices(26_000, 155_500, 2_100)).toMatchObject({
      cashArsCents: 40_430_000,
      listArsCents: 48_920_300,
    });
    expect(formatArsFromCents(48_920_300)).toBe("$489.203");
  });

  it("mantiene el ejemplo de 750 USD", () => {
    const prices = computeAutomaticPrices(75_000, 155_500, 2_100);
    expect(prices.cashArsCents).toBe(116_625_000);
    expect(formatArsFromCents(prices.cashArsCents)).toBe("$1.166.250");
    expect(prices.listArsCents).toBe(141_116_250);
    expect(formatArsFromCents(prices.listArsCents)).toBe("$1.411.162,50");
  });

  it("muestra cada cuota, no el total financiado", () => {
    expect(decimalStringToCents("187120.15")).toBe(18_712_015);
    expect(formatInstallment(3, 18_712_015)).toBe("3 cuotas de $187.120,15");
  });

  it("hace coincidir las 20 filas con la fórmula de la planilla", () => {
    expect(parsed.rows).toHaveLength(20);
    parsed.rows.forEach((row) => {
      const prices = computeAutomaticPrices(row.usdCents, 155_500, 2_100);
      expect(prices.cashArsCents).toBe(row.cashArsCents);
      expect(prices.listArsCents).toBe(row.listArsCents);
    });
  });
});

describe("planilla inicial", () => {
  it("conserva 17 usados y 3 nuevos, sin fusionar unidades distintas", () => {
    expect(parsed.invalid).toEqual([]);
    expect(parsed.rows.filter((row) => row.condition === "usado")).toHaveLength(17);
    expect(parsed.rows.filter((row) => row.condition === "nuevo")).toHaveLength(3);
    const white17 = parsed.rows.filter((row) => row.id === "U014" || row.id === "U015");
    expect(isSameCommercialUnit(white17[0], white17[1])).toBe(false);
    expect(white17.map((row) => row.batteryPercent)).toEqual([95, 100]);
  });

  it("marca el iPhone 18 Pro como próximo ingreso y sin color inventado", () => {
    const incoming = parsed.rows.find((row) => row.id === "N002");
    expect(incoming?.model).toBe("iPhone 18 Pro");
    expect(incoming?.stockStatus).toBe("proximo_ingreso");
    expect(incoming?.color).toBeNull();
    expect(incoming?.batteryPercent).toBeNull();
  });

  it("no inventa batería en los nuevos y rechaza una fila sin modelo", () => {
    expect(parsed.rows.filter((row) => row.condition === "nuevo").every((row) => row.batteryPercent == null)).toBe(true);
    const extra = parseInventoryCsv(`${INITIAL_INVENTORY_CSV}\n;;;1200;200`);
    expect(extra.rows).toHaveLength(20);
    expect(extra.invalid).toHaveLength(1);
  });

  it("detecta identificadores repetidos y no pisa un alta existente sin pedirlo", () => {
    expect(findRepeatedIds([{ id: "U001" }, { id: "U001" }])).toEqual(["U001"]);
    const plan = classifyImport(parsed.rows, ["U001"]);
    expect(plan.find((item) => item.row.id === "U001")?.action).toBe("duplicate");
    expect(plan.find((item) => item.row.id === "U002")?.action).toBe("create");
    expect(seedDecision(true, false)).toBe("skip");
    expect(seedDecision(true, true)).toBe("write");
  });
});

describe("stock", () => {
  const listing = rowToListing(parsed.rows[0], 0, "2026-11-10T00:00:00.000Z");

  it("deja de ofrecer un equipo cuando se marca vendido", () => {
    expect(isPubliclyAvailable(listing)).toBe(true);
    const sold = transitionStock(listing, "vendido", "2026-11-10T12:00:00.000Z");
    expect("listing" in sold).toBe(true);
    if (!("listing" in sold)) return;
    expect(sold.listing.quantity).toBe(0);
    expect(sold.listing.soldAt).toBe("2026-11-10T12:00:00.000Z");
    expect(isPubliclyAvailable(sold.listing)).toBe(false);
  });

  it("permite corregir el estado y no acepta stock negativo", () => {
    const sold = transitionStock(listing, "vendido", "2026-11-10T12:00:00.000Z");
    if (!("listing" in sold)) throw new Error("debería vender");
    const restored = transitionStock(sold.listing, "disponible", "2026-11-10T13:00:00.000Z");
    if (!("listing" in restored)) throw new Error("debería restaurar");
    expect(restored.listing.quantity).toBe(1);
    expect(restored.listing.soldAt).toBeNull();
    expect(isPubliclyAvailable(restored.listing)).toBe(true);
    expect("error" in transitionStock({ ...listing, quantity: -1 }, "disponible", "2026-11-10T13:00:00.000Z")).toBe(true);
  });
});

describe("whatsapp", () => {
  it("arma el mensaje del iPhone 15 Pro Max y codifica el enlace", () => {
    const unit = parsed.rows.find((row) => row.id === "U011");
    if (!unit) throw new Error("falta U011");
    const message = buildInquiryMessage({
      modelName: unit.model,
      storageGb: unit.storageGb,
      colorName: unit.color,
      condition: unit.condition,
      batteryPercent: unit.batteryPercent,
      internalCode: unit.id,
      stockStatus: unit.stockStatus,
    });
    expect(message).toContain("iPhone 15 Pro Max de 256 GB, color azul, con batería al 88%");
    expect(message).toContain("Código de unidad: U011");
    const url = buildWhatsAppUrl("+54 9 264 000-0000", message);
    expect(url?.startsWith("https://wa.me/5492640000000?text=")).toBe(true);
    expect(decodeURIComponent(url!.split("text=")[1])).toBe(message);
    expect(buildWhatsAppUrl("", message)).toBeNull();
    const installment = buildInstallmentInquiry(
      {
        modelName: unit.model,
        storageGb: unit.storageGb,
        colorName: unit.color,
        internalCode: unit.id,
      },
      3,
      "$539.769,66",
    );
    expect(installment).toContain("iPhone 15 Pro Max de 256 GB, color azul, en 3 cuotas de $539.769,66");
    expect(buildWhatsAppUrl("5492645514392", installment)).toContain("https://wa.me/5492645514392?text=");
  });
});

describe("autorización y formularios", () => {
  it("solo acepta el claim booleano de administrador", () => {
    expect(isAdminClaim({ admin: true })).toBe(true);
    expect(isAdminClaim({ admin: "true" })).toBe(false);
    expect(isAdminClaim({ admin: false })).toBe(false);
    expect(isAdminClaim({})).toBe(false);
    expect(isSameOrigin("https://mundoapple.vercel.app", "mundoapple.vercel.app")).toBe(true);
    expect(isSameOrigin("https://otro.example", "mundoapple.vercel.app")).toBe(false);
  });

  it("rechaza batería imposible y cantidad negativa", () => {
    const valid = {
      ...emptyListingForm(),
      id: "U100",
      modelName: "iPhone 15",
      family: "iPhone 15",
      storageGb: 128,
      colorName: "Azul",
      aestheticCondition: "Bueno",
      title: "iPhone 15",
      slug: "iphone-15-128gb-azul-u100",
      shortDescription: "Equipo usado publicado por Mundo Apple.",
      description: "Equipo usado publicado por Mundo Apple en San Juan.",
      seoTitle: "iPhone 15 en San Juan",
      seoDescription: "Consultá este iPhone 15 en Mundo Apple.",
      priceUsd: "500",
      cashArs: "777500",
      listArs: "940775",
      cuota3: "100",
      cuota6: "100",
      cuota9: "100",
      cuota12: "100",
      batteryPercent: "90",
    };
    expect(listingFormSchema.safeParse(valid).success).toBe(true);
    expect(listingFormSchema.safeParse({ ...valid, batteryPercent: "140" }).success).toBe(false);
    expect(listingFormSchema.safeParse({ ...valid, quantity: -1 }).success).toBe(false);
  });
});

describe("catálogo", () => {
  it("diferencia unidades del mismo modelo al filtrar", () => {
    const listings = parsed.rows.map((row, index) => rowToListing(row, index, "2026-11-10T00:00:00.000Z"));
    const proBlue = applyCatalogFilters(listings, { q: "15 pro", color: "Azul" });
    expect(proBlue.map((item) => item.id).sort()).toEqual(["U007", "U009", "U011"]);
    const highBattery = applyCatalogFilters(listings, { bateriaMin: "100", estado: "usado" });
    expect(highBattery.every((item) => (item.batteryPercent ?? 0) >= 100)).toBe(true);
    expect(highBattery.some((item) => item.id === "U014")).toBe(false);
  });
});

describe("códigos, ventas y ganancia", () => {
  it("sigue la serie U para usados y N para sellados", () => {
    const codes = parsed.rows.map((row) => row.id);
    expect(nextUnitCode(codes, "usado")).toBe("U018");
    expect(nextUnitCode(codes, "nuevo")).toBe("N004");
    expect(nextUnitCode([], "usado")).toBe("U001");
  });

  it("descuenta una unidad y cierra el equipo recién cuando no queda stock", () => {
    const listing = { ...rowToListing(parsed.rows[0], 0, "2026-11-10T00:00:00.000Z"), quantity: 2, costArsCents: 30000000 };
    const first = applySale(listing, { quantity: 1, unitSaleArsCents: 40430000, now: "2026-11-10T12:00:00.000Z" });
    if ("error" in first) throw new Error(first.error);
    expect(first.listing.quantity).toBe(1);
    expect(first.listing.stockStatus).toBe("disponible");
    expect(isInStore(first.listing)).toBe(true);
    expect(first.sale.unitCostArsCents).toBe(30000000);

    const second = applySale(first.listing, { quantity: 1, unitSaleArsCents: 40000000, now: "2026-11-10T13:00:00.000Z" });
    if ("error" in second) throw new Error(second.error);
    expect(second.listing.quantity).toBe(0);
    expect(second.listing.stockStatus).toBe("vendido");
    expect(isInStore(second.listing)).toBe(false);
    expect(isPubliclyAvailable(second.listing)).toBe(false);

    const restored = restoreVoidedSale(second.listing, second.sale, "2026-11-10T14:00:00.000Z");
    expect(restored.quantity).toBe(1);
    expect(restored.stockStatus).toBe("disponible");
  });

  it("suma la ganancia solo cuando hay costo y precio cobrado", () => {
    const withCost = { quantity: 1, unitCostArsCents: 100000, unitSaleArsCents: 150000, voided: false };
    const withoutCost = { quantity: 1, unitCostArsCents: null, unitSaleArsCents: 150000, voided: false };
    expect(lineProfit(withCost)).toBe(50000);
    expect(lineProfit(withoutCost)).toBeNull();
    expect(profitTotals([withCost, withoutCost])).toEqual({ cost: 100000, revenue: 150000, profit: 50000, pending: 1, complete: 1 });
  });

  it("pagina de a 10, del más nuevo al más viejo", () => {
    const items = Array.from({ length: 12 }, (_, index) => ({
      createdAt: `2026-11-${String(index + 1).padStart(2, "0")}`,
      internalCode: `U${index}`,
    }));
    const newestFirst = [...items].sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    const first = pageOf(newestFirst, 1);
    expect(first.total).toBe(12);
    expect(first.pages).toBe(2);
    expect(first.items).toHaveLength(10);
    expect(first.items[0]?.internalCode).toBe("U11");
    expect(pageOf(newestFirst, 2).items).toHaveLength(2);
  });
});
