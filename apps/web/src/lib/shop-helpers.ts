import type {
  PublicCatalogCategory,
  PublicCatalogItem,
  PublicShop,
  PublicShopHours,
  PublicShopLocation,
} from "@chowk/shared";

const WEEKDAY_MAP: Record<string, number> = {
  Sun: 0,
  Mon: 1,
  Tue: 2,
  Wed: 3,
  Thu: 4,
  Fri: 5,
  Sat: 6,
};

export function resolveLanguage(
  shop: Pick<PublicShop, "defaultLanguage" | "enabledLanguages">,
  langParam?: string | string[] | null,
): string {
  const raw = Array.isArray(langParam) ? langParam[0] : langParam;
  const candidate = raw?.trim().toLowerCase();
  if (candidate && shop.enabledLanguages.includes(candidate)) {
    return candidate;
  }
  if (shop.enabledLanguages.includes(shop.defaultLanguage)) {
    return shop.defaultLanguage;
  }
  return shop.enabledLanguages[0] ?? "en";
}

export function localized(
  text: Record<string, string> | undefined | null,
  lang: string,
  fallbackLang = "en",
): string {
  if (!text) return "";
  const direct = text[lang]?.trim();
  if (direct) return direct;
  const fallback = text[fallbackLang]?.trim();
  if (fallback) return fallback;
  const english = text.en?.trim();
  if (english) return english;
  return "";
}

export function telHref(phone?: string | null): string | null {
  if (!phone) return null;
  const cleaned = phone.trim().replace(/[^\d+]/g, "");
  return /\d/.test(cleaned) ? `tel:${cleaned}` : null;
}

export function whatsappHref(whatsapp?: string | null): string | null {
  if (!whatsapp) return null;
  const digits = whatsapp.replace(/\D/g, "");
  return digits ? `https://wa.me/${digits}` : null;
}

export function mapHref(location?: PublicShopLocation | null): string | null {
  if (!location) return null;
  const mapUrl = location.mapUrl?.trim();
  if (mapUrl) return mapUrl;
  if (typeof location.lat === "number" && typeof location.lng === "number") {
    return `https://www.openstreetmap.org/?mlat=${location.lat}&mlon=${location.lng}#map=16/${location.lat}/${location.lng}`;
  }
  return null;
}

export function websiteHref(url?: string | null): string | null {
  if (!url) return null;
  const trimmed = url.trim();
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "http:" || parsed.protocol === "https:" ? parsed.toString() : null;
  } catch {
    return null;
  }
}

export function formatPrice(price?: number | null): string | null {
  if (typeof price !== "number" || Number.isNaN(price)) return null;
  return `Rs. ${new Intl.NumberFormat("en-US").format(price)}`;
}

function parseMinutes(hhmm: string): number | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(hhmm.trim());
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function getKathmanduDayAndMinutes(now: Date): { day: number; minutes: number } {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone: "Asia/Kathmandu",
    weekday: "short",
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23",
  }).formatToParts(now);

  const weekday = parts.find((p) => p.type === "weekday")?.value ?? "Sun";
  const hour = Number(parts.find((p) => p.type === "hour")?.value ?? "0");
  const minute = Number(parts.find((p) => p.type === "minute")?.value ?? "0");
  return {
    day: WEEKDAY_MAP[weekday] ?? 0,
    minutes: hour * 60 + minute,
  };
}

export function isOpenNow(
  hours: PublicShopHours[] | undefined | null,
  now: Date = new Date(),
): boolean {
  if (!hours || hours.length === 0) return false;
  const { day, minutes } = getKathmanduDayAndMinutes(now);

  const todayEntry = hours.find((h) => h.day === day);
  if (todayEntry && !todayEntry.closed) {
    const openMin = parseMinutes(todayEntry.open);
    const closeMin = parseMinutes(todayEntry.close);
    if (openMin !== null && closeMin !== null) {
      if (openMin < closeMin && minutes >= openMin && minutes < closeMin) {
        return true;
      }
      if (openMin > closeMin && minutes >= openMin) {
        return true;
      }
    }
  }

  const yesterday = (day + 6) % 7;
  const yesterdayEntry = hours.find((h) => h.day === yesterday);
  if (yesterdayEntry && !yesterdayEntry.closed) {
    const openMin = parseMinutes(yesterdayEntry.open);
    const closeMin = parseMinutes(yesterdayEntry.close);
    if (openMin !== null && closeMin !== null && openMin > closeMin && minutes < closeMin) {
      return true;
    }
  }

  return false;
}

export interface CategoryGroup {
  category: PublicCatalogCategory | null;
  items: PublicCatalogItem[];
}

export function groupItemsByCategory(
  categories: PublicCatalogCategory[],
  items: PublicCatalogItem[],
): CategoryGroup[] {
  const sortedCategories = [...categories].sort((a, b) => a.sortOrder - b.sortOrder);
  const sortedItems = [...items].sort((a, b) => a.sortOrder - b.sortOrder);
  const byCategory = new Map<string, PublicCatalogItem[]>();
  const uncategorized: PublicCatalogItem[] = [];

  for (const item of sortedItems) {
    if (item.categoryId) {
      const list = byCategory.get(item.categoryId);
      if (list) list.push(item);
      else byCategory.set(item.categoryId, [item]);
    } else {
      uncategorized.push(item);
    }
  }

  const groups: CategoryGroup[] = [];
  for (const category of sortedCategories) {
    const categoryItems = byCategory.get(category.id);
    if (categoryItems && categoryItems.length > 0) {
      groups.push({ category, items: categoryItems });
      byCategory.delete(category.id);
    }
  }

  for (const remaining of byCategory.values()) {
    uncategorized.push(...remaining);
  }

  if (uncategorized.length > 0) {
    groups.push({ category: null, items: uncategorized });
  }

  return groups;
}
