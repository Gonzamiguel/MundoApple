import { digitsOnly } from "@/lib/utils";

export interface InquirySubject {
  modelName: string;
  storageGb: number;
  colorName: string | null;
  condition: "nuevo" | "usado";
  batteryPercent: number | null;
  internalCode: string;
  stockStatus: string;
}

export function buildInquiryMessage(subject: InquirySubject) {
  const details = [`de ${subject.storageGb} GB`];
  if (subject.colorName) details.push(`color ${subject.colorName.toLocaleLowerCase("es-AR")}`);
  if (subject.condition === "usado" && subject.batteryPercent != null) {
    details.push(`con batería al ${subject.batteryPercent}%`);
  }

  const intent =
    subject.stockStatus === "proximo_ingreso"
      ? "Quisiera consultar el ingreso, la disponibilidad y los medios de pago."
      : "Quisiera consultar disponibilidad y medios de pago.";

  return `Hola Mundo Apple, vi en su página el ${subject.modelName} ${details.join(", ")}. ${intent} Código de unidad: ${subject.internalCode}.`;
}

export function buildInstallmentInquiry(
  subject: Pick<InquirySubject, "modelName" | "storageGb" | "colorName" | "internalCode">,
  count: number,
  amountLabel: string,
) {
  const color = subject.colorName ? `, color ${subject.colorName.toLocaleLowerCase("es-AR")}` : "";
  return `Hola, te consulto por el ${subject.modelName} de ${subject.storageGb} GB${color}, en ${count} cuotas de ${amountLabel}. Código de unidad: ${subject.internalCode}.`;
}

export function buildWhatsAppUrl(phone: string | null | undefined, message: string) {
  const digits = digitsOnly(phone ?? "");
  if (!digits) return null;
  return `https://wa.me/${digits}?text=${encodeURIComponent(message)}`;
}

export function generalInquiryMessage() {
  return "Hola Mundo Apple, quisiera consultar por un iPhone.";
}
