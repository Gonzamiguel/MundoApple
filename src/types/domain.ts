export const STOCK_STATUSES = [
  "disponible",
  "reservado",
  "vendido",
  "proximo_ingreso",
  "consultar",
  "oculto",
] as const;

export type StockStatus = (typeof STOCK_STATUSES)[number];

export const CONDITIONS = ["nuevo", "usado"] as const;
export type DeviceCondition = (typeof CONDITIONS)[number];

export const PRICE_MODES = ["automatico", "manual"] as const;
export type PriceMode = (typeof PRICE_MODES)[number];

export const MODEL_LINES = ["standard", "plus", "pro", "pro_max"] as const;
export type ModelLine = (typeof MODEL_LINES)[number];

export const INSTALLMENT_COUNTS = [3, 6, 9, 12] as const;
export type InstallmentCount = (typeof INSTALLMENT_COUNTS)[number];

export interface TechSpecs {
  display: string;
  processor: string;
  cameras: string;
  storageNote: string;
  connectivity: string;
  port: string;
  os: string;
  extras: string[];
  sourceUrl: string;
  sourceNote: string;
}

export interface ListingImage {
  id: string;
  url: string | null;
  alt: string;
  kind: "illustrative" | "actual";
  isCover: boolean;
  order: number;
  storagePath: string | null;
  source: string;
  pendingReplacement: boolean;
}

export interface FinancingInstallment {
  count: InstallmentCount;
  enabled: boolean;
  amountCents: number;
  mode: "manual" | "calculated";
}

export interface Listing {
  id: string;
  internalCode: string;
  modelId: string;
  variantId: string;
  slug: string;
  title: string;
  modelName: string;
  family: string;
  line: ModelLine;
  brand: "Apple";
  storageGb: number;
  colorName: string | null;
  colorPending: boolean;
  colorHex: string;
  condition: DeviceCondition;
  batteryPercent: number | null;
  aestheticCondition: string;
  observations: string;
  shortDescription: string;
  description: string;
  specs: TechSpecs;
  seoTitle: string;
  seoDescription: string;
  priceUsdCents: number;
  cashArsCents: number;
  listArsCents: number;
  /** Lo que se pagó por la unidad, en centavos de USD. Null si todavía no se cargó. */
  costUsdCents: number | null;
  /** Mismo costo convertido a centavos de ARS con la cotización vigente al guardarlo. */
  costArsCents: number | null;
  priceMode: PriceMode;
  financing: FinancingInstallment[];
  quantity: number;
  stockStatus: StockStatus;
  published: boolean;
  featured: boolean;
  featureOrder: number;
  priority: number;
  images: ListingImage[];
  stockValidated: boolean;
  archived: boolean;
  soldAt: string | null;
  importSource: string | null;
  importedAt: string | null;
  createdAt: string;
  updatedAt: string;
}

export interface DeviceModel {
  id: string;
  name: string;
  family: string;
  line: ModelLine;
  brand: "Apple";
  slug: string;
  shortDescription: string;
  description: string;
  specs: TechSpecs;
  published: boolean;
  updatedAt: string;
}

export interface Variant {
  id: string;
  modelId: string;
  storageGb: number;
  colorName: string | null;
  colorPending: boolean;
  colorHex: string;
  updatedAt: string;
}

export interface BusinessSettings {
  name: string;
  description: string;
  logoPath: string;
  instagramUrl: string;
  whatsappPhone: string | null;
  location: string;
  address: string | null;
  hours: string | null;
  paymentsInfo: string | null;
  warrantyInfo: string | null;
  seoTitle: string;
  seoDescription: string;
}

export interface PricingPlanSetting {
  count: InstallmentCount;
  enabled: boolean;
  /** Tasa global opcional, en puntos básicos. Null hasta que el negocio la defina. */
  globalRateBps: number | null;
}

export interface PricingSettings {
  /** ARS por USD, con 2 decimales implícitos. 155500 = 1555,00. */
  usdRateScaled: number;
  /** Recargo comercial en puntos básicos. 2100 = 21 %. No es una etiqueta de IVA. */
  surchargeBps: number;
  plans: PricingPlanSetting[];
  priceDisclaimer: string;
}

export interface HeroContent {
  enabled: boolean;
  title: string;
  subtitle: string;
  primaryCtaLabel: string;
  primaryCtaHref: string;
  secondaryCtaLabel: string;
  imageAlt: string;
  imageUrl: string | null;
  illustrativeModel: string;
  illustrativeColorHex: string;
}

export interface CategoryContent {
  key: string;
  title: string;
  description: string;
  href: string;
  illustrativeModel: string;
  illustrativeColorHex: string;
}

export interface BenefitContent {
  title: string;
  description: string;
}

export interface Testimonial {
  id: string;
  quote: string;
  author: string;
  authorized: boolean;
}

export interface HomeContent {
  hero: HeroContent;
  categoriesEnabled: boolean;
  categories: CategoryContent[];
  featuredEnabled: boolean;
  featuredTitle: string;
  featuredSubtitle: string;
  benefitsEnabled: boolean;
  benefitsTitle: string;
  benefits: BenefitContent[];
  incomingEnabled: boolean;
  incomingTitle: string;
  incomingSubtitle: string;
  finalCtaEnabled: boolean;
  finalCtaTitle: string;
  finalCtaSubtitle: string;
  finalCtaLabel: string;
  testimonialsEnabled: boolean;
  testimonials: Testimonial[];
}

export interface AboutContent {
  title: string;
  paragraphs: string[];
}

export interface FaqItem {
  question: string;
  answer: string;
}

export interface ConditionsContent {
  body: string;
}

export interface ActivityEntry {
  id: string;
  at: string;
  type: "import" | "price" | "stock" | "content" | "create" | "archive" | "settings";
  summary: string;
  listingId: string | null;
  actor: string;
}

export interface SaleRecord {
  id: string;
  listingId: string;
  internalCode: string;
  modelName: string;
  storageGb: number;
  colorName: string | null;
  quantity: number;
  unitCostArsCents: number | null;
  unitSaleArsCents: number;
  soldAt: string;
  actor: string;
  voided: boolean;
}

export interface AnalyticsEvent {
  id: string;
  type: "product_view" | "whatsapp_click" | "instagram_click";
  listingId: string | null;
  path: string;
  createdAt: string;
}

export type DataStatus = "ok" | "unconfigured" | "error";

export interface DataResult<T> {
  status: DataStatus;
  data: T;
  message?: string;
}
