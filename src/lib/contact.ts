import { buildWhatsAppUrl, generalInquiryMessage } from "@/lib/whatsapp";
import type { BusinessSettings } from "@/types/domain";

export function contactHref(business: Pick<BusinessSettings, "whatsappPhone" | "instagramUrl">) {
  return buildWhatsAppUrl(business.whatsappPhone, generalInquiryMessage()) ?? business.instagramUrl;
}

export function contactChannel(business: Pick<BusinessSettings, "whatsappPhone">): "whatsapp" | "instagram" {
  return business.whatsappPhone ? "whatsapp" : "instagram";
}
