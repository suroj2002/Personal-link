import type { Locale, LocalizedText } from "./i18n";

/**
 * Ma'lumotlar bazasi (src/data/database.json) tuzilmasi uchun TypeScript tiplari.
 */

/** Loyiha kartalari uchun tayyor rang mavzulari (src/lib/themes.ts da aniqlangan) */
export type ThemeId = "blue" | "green" | "purple" | "orange" | "pink" | "cyan" | "red" | "amber";

export interface Profile {
  name: string;
  role: LocalizedText;
  bio: LocalizedText;
  location: LocalizedText;
  /** /public ichidagi fayl yoki to'liq URL */
  avatar: string;
  /** "Buyurtmalar uchun ochiq" indikatori yoqilganmi */
  available: boolean;
  statusText: LocalizedText;
  /** Saytning haqiqiy manzili (SEO va OpenGraph uchun) */
  siteUrl: string;
  techStack: string[];
  /** Asosiy aksent tugma (masalan, Telegram orqali bog'lanish). url bo'sh bo'lsa ko'rinmaydi */
  contact: {
    label: LocalizedText;
    description: LocalizedText;
    url: string;
  };
}

/** Ijtimoiy tarmoq: platform = catalog.ts dagi SOCIAL_CATALOG id si */
export interface SocialItem {
  id: string;
  platform: string;
  url: string;
}

/** Frilans birja: platform = catalog.ts dagi MARKETPLACE_CATALOG id si */
export interface MarketplaceItem {
  id: string;
  platform: string;
  description: LocalizedText;
  url: string;
}

/** Bo'lim ichidagi alohida loyiha / slayd (har bir til uchun alohida slayd bilan) */
export interface ShowcaseItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  tags: string[];
  /** Har bir til (uz, ru, en) uchun alohida slayd HTML kodi */
  slideHtml?: LocalizedText;
  /** Har bir til uchun statik slayd manzili (masalan, /yt-uz-tarjimon.html) */
  embedUrl?: LocalizedText;
  /** Haqiqiy loyiha havolasi (ixtiyoriy) */
  liveUrl?: string;
}

/** Xizmat / loyiha uchun taxminiy narx oralig'i */
export interface ProjectPricing {
  /** Barcha tillarda ko'rinadigan USD narx oralig'i (masalan, "$150 – $500") */
  usd: string;
  /** O'zbek tilida qo'shimcha lokal valyuta (ixtiyoriy, masalan: "1.9 – 6.4 mln so'm") */
  uz?: string;
  /** Rus tilida qo'shimcha lokal valyuta (ixtiyoriy, masalan: "15 000 – 50 000 ₽") */
  ru?: string;
}

/** Xizmat / loyiha kartasi */
export interface ProjectItem {
  id: string;
  title: LocalizedText;
  description: LocalizedText;
  tags: string[];
  theme: ThemeId;
  /** Bo'sh bo'lsa — "Loyihani ko'rish" tugmasi chiqmaydi */
  projectUrl: string;
  /** Taxminiy narx oralig'i ($ va lokal valyutada) */
  pricing?: ProjectPricing;
  /** Bo'lim ichida yuklangan loyihalar; bo'sh bo'lsa projectUrl yoki oddiy karta chiqadi */
  showcaseItems?: ShowcaseItem[];
}

/** Mijoz tomonidan yuborilgan tezkor so'rov */
export interface InquiryItem {
  id: string;
  name: string;
  contact: string;
  service?: string;
  message: string;
  locale: Locale;
  createdAt: string;
  read?: boolean;
}

export interface Database {
  profile: Profile;
  socials: SocialItem[];
  marketplaces: MarketplaceItem[];
  projects: ProjectItem[];
  inquiries?: InquiryItem[];
}
