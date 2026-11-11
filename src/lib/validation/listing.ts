import { INSTALLMENT_COUNTS, MODEL_LINES, PRICE_MODES, STOCK_STATUSES } from "@/types/domain";
import { z } from "zod";

const money = z
  .string()
  .trim()
  .min(1, "Completá el importe.")
  .refine((value) => /^\d+(\.\d+)?$/.test(value.replace(",", ".")), "Importe inválido.");

export const listingFormSchema = z
  .object({
    id: z.string().trim().min(2, "El código interno es demasiado corto.").max(40),
    modelName: z.string().trim().min(3, "Indicá el modelo."),
    family: z.string().trim().min(3, "Indicá la familia."),
    line: z.enum(MODEL_LINES),
    storageGb: z.coerce.number().int().positive("La capacidad debe ser mayor a cero."),
    colorName: z.string().trim().max(40),
    colorPending: z.boolean(),
    condition: z.enum(["nuevo", "usado"]),
    batteryPercent: z.string().trim(),
    aestheticCondition: z.string().trim().min(2, "Indicá la condición estética."),
    observations: z.string().trim().max(2000),
    title: z.string().trim().min(3, "El título es demasiado corto."),
    slug: z
      .string()
      .trim()
      .min(3)
      .regex(/^[a-z0-9]+(?:-[a-z0-9]+)*$/, "El slug solo puede tener minúsculas, números y guiones."),
    shortDescription: z.string().trim().min(10, "La descripción corta es muy breve."),
    description: z.string().trim().min(10, "La descripción es muy breve."),
    display: z.string().trim(),
    processor: z.string().trim(),
    cameras: z.string().trim(),
    storageNote: z.string().trim(),
    connectivity: z.string().trim(),
    port: z.string().trim(),
    os: z.string().trim(),
    extras: z.string().trim(),
    sourceUrl: z.string().trim(),
    sourceNote: z.string().trim(),
    seoTitle: z.string().trim().min(5).max(160),
    seoDescription: z.string().trim().min(10).max(320),
    priceUsd: money,
    cashArs: money,
    listArs: money,
    costUsd: z
      .string()
      .trim()
      .refine((value) => value === "" || /^\d+([.,]\d+)?$/.test(value), "El costo no es válido."),
    priceMode: z.enum(PRICE_MODES),
    cuota3: money,
    cuota6: money,
    cuota9: money,
    cuota12: money,
    cuota3Enabled: z.boolean(),
    cuota6Enabled: z.boolean(),
    cuota9Enabled: z.boolean(),
    cuota12Enabled: z.boolean(),
    quantity: z.coerce.number().int().min(0, "La cantidad no puede ser negativa."),
    stockStatus: z.enum(STOCK_STATUSES),
    published: z.boolean(),
    featured: z.boolean(),
    featureOrder: z.coerce.number().int().min(0),
    priority: z.coerce.number().int().min(0),
    confirmSimilar: z.boolean(),
  })
  .superRefine((value, context) => {
    if (value.condition === "usado" && value.batteryPercent.trim()) {
      const battery = Number(value.batteryPercent);
      if (!Number.isInteger(battery) || battery < 0 || battery > 100) {
        context.addIssue({
          code: z.ZodIssueCode.custom,
          path: ["batteryPercent"],
          message: "La batería debe ser un entero entre 0 y 100.",
        });
      }
    }
    if (!value.colorPending && !value.colorName.trim()) {
      context.addIssue({
        code: z.ZodIssueCode.custom,
        path: ["colorName"],
        message: "Indicá el color o marcalo como pendiente.",
      });
    }
  });

export type ListingFormValues = z.infer<typeof listingFormSchema>;

export const businessFormSchema = z.object({
  name: z.string().trim().min(2),
  description: z.string().trim().min(10),
  instagramUrl: z.string().trim().url("El Instagram tiene que ser una URL."),
  whatsappPhone: z.string().trim(),
  location: z.string().trim().min(2),
  address: z.string().trim(),
  hours: z.string().trim(),
  paymentsInfo: z.string().trim(),
  warrantyInfo: z.string().trim(),
  seoTitle: z.string().trim().min(5).max(160),
  seoDescription: z.string().trim().min(10).max(320),
});

export const pricingFormSchema = z.object({
  usdRate: z.string().trim().min(1, "Indicá la cotización."),
  surchargePercent: z.string().trim().min(1, "Indicá el recargo."),
  priceDisclaimer: z.string().trim().min(10),
  plan3: z.boolean(),
  plan6: z.boolean(),
  plan9: z.boolean(),
  plan12: z.boolean(),
  rate3: z.string().trim(),
  rate6: z.string().trim(),
  rate9: z.string().trim(),
  rate12: z.string().trim(),
});

export const contentTextSchema = z.object({
  heroTitle: z.string().trim().min(3),
  heroSubtitle: z.string().trim().min(10),
  heroPrimaryLabel: z.string().trim().min(2),
  heroSecondaryLabel: z.string().trim().min(2),
  featuredTitle: z.string().trim().min(2),
  featuredSubtitle: z.string().trim().min(2),
  benefitsTitle: z.string().trim().min(2),
  incomingTitle: z.string().trim().min(2),
  incomingSubtitle: z.string().trim().min(2),
  finalTitle: z.string().trim().min(2),
  finalSubtitle: z.string().trim().min(2),
  finalLabel: z.string().trim().min(2),
  aboutTitle: z.string().trim().min(2),
  aboutBody: z.string().trim().min(10),
  conditions: z.string().trim().min(10),
});

export { INSTALLMENT_COUNTS };
