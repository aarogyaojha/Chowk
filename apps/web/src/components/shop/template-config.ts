import type { TemplateType } from "@chowk/shared";

export interface TemplateUiConfig {
  catalogLabel: { en: string; ne: string };
  featuredTitle: { en: string; ne: string };
  viewCatalogLabel: { en: string; ne: string };
  showWhatWeDo: boolean;
  showWhatsappInHeader: boolean;
  showTrackCard: boolean;
  showCallToBook: boolean;
  footerVariant: "full" | "compact" | "hours";
}

export const TEMPLATE_CONFIG: Record<`${TemplateType}`, TemplateUiConfig> = {
  GENERAL: {
    catalogLabel: { en: "Items", ne: "सामानहरू" },
    featuredTitle: { en: "Featured Items", ne: "विशेष सामानहरू" },
    viewCatalogLabel: { en: "View items", ne: "सामान हेर्नुहोस्" },
    showWhatWeDo: true,
    showWhatsappInHeader: false,
    showTrackCard: false,
    showCallToBook: false,
    footerVariant: "full",
  },
  TRACKING: {
    catalogLabel: { en: "Services", ne: "सेवाहरू" },
    featuredTitle: { en: "Popular Services", ne: "लोकप्रिय सेवाहरू" },
    viewCatalogLabel: { en: "View all services", ne: "सबै सेवाहरू हेर्नुहोस्" },
    showWhatWeDo: false,
    showWhatsappInHeader: true,
    showTrackCard: true,
    showCallToBook: true,
    footerVariant: "compact",
  },
  MENU_QR: {
    catalogLabel: { en: "Menu", ne: "मेनु" },
    featuredTitle: { en: "Popular Dishes", ne: "लोकप्रिय परिकारहरू" },
    viewCatalogLabel: { en: "View menu", ne: "मेनु हेर्नुहोस्" },
    showWhatWeDo: true,
    showWhatsappInHeader: false,
    showTrackCard: false,
    showCallToBook: true,
    footerVariant: "hours",
  },
};

export function pickLabel(labels: { en: string; ne: string }, lang: string): string {
  return lang === "ne" ? labels.ne : labels.en;
}
