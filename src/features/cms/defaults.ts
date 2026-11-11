import type {
  AboutContent,
  BusinessSettings,
  ConditionsContent,
  FaqItem,
  HomeContent,
  PricingSettings,
} from "@/types/domain";
import { DEFAULT_SURCHARGE_BPS, DEFAULT_USD_RATE_SCALED } from "@/lib/money";

export const defaultBusiness = (): BusinessSettings => ({
  name: "Mundo Apple",
  description: "Comercialización de equipos iPhone en San Juan, Argentina.",
  logoPath: "/brand/mundo-apple-logo.png",
  instagramUrl: "https://www.instagram.com/mundoapple_sj/",
  whatsappPhone: "5492645514392",
  location: "San Juan, Argentina",
  address: null,
  hours: null,
  paymentsInfo: null,
  warrantyInfo: null,
  seoTitle: "Mundo Apple San Juan | iPhone nuevos y usados",
  seoDescription:
    "Catálogo de iPhone nuevos y usados en Mundo Apple, San Juan. Consultá modelos, estado de batería, precios y próximos ingresos.",
});

export const defaultPricing = (): PricingSettings => ({
  usdRateScaled: DEFAULT_USD_RATE_SCALED,
  surchargeBps: DEFAULT_SURCHARGE_BPS,
  plans: [
    { count: 3, enabled: true, globalRateBps: null },
    { count: 6, enabled: true, globalRateBps: null },
    { count: 9, enabled: true, globalRateBps: null },
    { count: 12, enabled: true, globalRateBps: null },
  ],
  priceDisclaimer:
    "Los precios y la disponibilidad pueden modificarse. Confirmá el valor vigente y los medios de pago al consultar. La cotización es la referencia configurada por Mundo Apple y no una tasa en tiempo real.",
});

export const defaultHome = (): HomeContent => ({
  hero: {
    enabled: true,
    title: "Tu próximo iPhone está más cerca.",
    subtitle:
      "Descubrí los equipos disponibles en Mundo Apple. Explorá modelos, compará características y encontrá el indicado para vos.",
    primaryCtaLabel: "Explorar catálogo",
    primaryCtaHref: "/catalogo",
    secondaryCtaLabel: "Consultar por WhatsApp",
    imageAlt: "iPhone ilustrado para Mundo Apple",
    imageUrl: null,
    illustrativeModel: "iPhone 17 Pro",
    illustrativeColorHex: "#D86A32",
  },
  categoriesEnabled: true,
  categories: [
    {
      key: "usados",
      title: "iPhone usados",
      description: "Equipos con batería, color y condición informados en cada ficha.",
      href: "/usados",
      illustrativeModel: "iPhone 15 Pro",
      illustrativeColorHex: "#3E5164",
    },
    {
      key: "nuevos",
      title: "iPhone nuevos",
      description: "Equipos nuevos publicados por el negocio. La disponibilidad se confirma al consultar.",
      href: "/nuevos",
      illustrativeModel: "iPhone 17 Pro Max",
      illustrativeColorHex: "#D86A32",
    },
    {
      key: "proximos",
      title: "Próximos ingresos",
      description: "Lo que está por llegar. Podés consultar antes de que ingrese.",
      href: "/proximos-ingresos",
      illustrativeModel: "iPhone 18 Pro",
      illustrativeColorHex: "#E5E7EB",
    },
  ],
  featuredEnabled: true,
  featuredTitle: "Elegidos de la tienda",
  featuredSubtitle: "Una selección armada por Mundo Apple para empezar a mirar.",
  benefitsEnabled: true,
  benefitsTitle: "Así podés elegir",
  benefits: [
    {
      title: "Consultá por diferentes modelos",
      description: "Recorré el catálogo y escribinos por el equipo que te interesa.",
    },
    {
      title: "Encontrá información sobre el estado",
      description: "En los usados publicados vas a ver batería y condición cuando el negocio las cargó.",
    },
    {
      title: "Conocé los medios de pago",
      description: "Los medios se confirman en la consulta. El sitio no procesa pagos.",
    },
    {
      title: "Recibí asesoramiento para elegir",
      description: "Si todavía no definiste el modelo, Mundo Apple te ayuda a compararlo.",
    },
  ],
  incomingEnabled: true,
  incomingTitle: "Lo que se viene a Mundo Apple.",
  incomingSubtitle: "Equipos publicados como próximo ingreso, con el precio orientativo cuando existe.",
  finalCtaEnabled: true,
  finalCtaTitle: "¿No sabés qué iPhone elegir?",
  finalCtaSubtitle: "Escribinos y te ayudamos a encontrar el modelo indicado.",
  finalCtaLabel: "Hablar con Mundo Apple",
  testimonialsEnabled: true,
  testimonials: [],
});

export const defaultAbout = (): AboutContent => ({
  title: "Mundo Apple en San Juan",
  paragraphs: [
    "Mundo Apple comercializa equipos iPhone en San Juan, Argentina. En esta página podés ver los modelos publicados, sus precios y el estado informado de cada unidad.",
    "La consulta se hace por WhatsApp o Instagram. El sitio no toma pedidos ni procesa pagos.",
    "Las fotografías marcadas como ilustrativas orientan sobre el modelo y el color. No son fotos del equipo usado específico hasta que el negocio cargue las suyas.",
  ],
});

export const defaultFaq = (): FaqItem[] => [
  {
    question: "¿Cómo consulto un equipo?",
    answer:
      "Desde la ficha del producto podés escribir por WhatsApp, si el número está configurado, o por Instagram. El mensaje incluye el modelo y el código de la unidad.",
  },
  {
    question: "¿El precio publicado es el definitivo?",
    answer:
      "Es el precio cargado por Mundo Apple en ese momento. Puede cambiar. Conviene confirmarlo al consultar, junto con la disponibilidad.",
  },
  {
    question: "¿Qué significa el porcentaje de batería?",
    answer:
      "En los equipos usados es el dato que cargó el negocio. No se publica un porcentaje inventado. En los equipos nuevos ese dato no corresponde.",
  },
  {
    question: "¿La foto es del equipo exacto?",
    answer:
      "Si la ficha dice imagen ilustrativa, no es una fotografía de esa unidad. Cuando haya fotos reales del equipo, se identifican como tales.",
  },
  {
    question: "¿Puedo comprar desde la página?",
    answer: "No. Mundo Apple no tiene carrito ni pago en línea. La reserva y la forma de pago se conversan con el negocio.",
  },
];

export const defaultConditions = (): ConditionsContent => ({
  body: "Los precios y la disponibilidad pueden modificarse sin aviso previo en esta página. Las cuotas muestran el importe de cada cuota según la información cargada por Mundo Apple. Confirmá el total, los medios de pago y la disponibilidad antes de coordinar.",
});
