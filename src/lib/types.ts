/**
 * Ma'lumotlar bazasi (src/data/database.json) tuzilmasi uchun TypeScript tiplari.
 */

/** Loyiha kartalari uchun tayyor rang mavzulari (src/lib/themes.ts da aniqlangan) */
export type ThemeId = "blue" | "green" | "purple" | "orange" | "pink" | "cyan" | "red" | "amber";

export interface Profile {
  name: string;
  role: string;
  bio: string;
  location: string;
  /** /public ichidagi fayl yoki to'liq URL */
  avatar: string;
  /** "Buyurtmalar uchun ochiq" indikatori yoqilganmi */
  available: boolean;
  statusText: string;
  /** Saytning haqiqiy manzili (SEO va OpenGraph uchun) */
  siteUrl: string;
  techStack: string[];
  /** Asosiy aksent tugma (masalan, Telegram orqali bog'lanish). url bo'sh bo'lsa ko'rinmaydi */
  contact: {
    label: string;
    description: string;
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
  description: string;
  url: string;
}

/** Xizmat / loyiha kartasi */
export interface ProjectItem {
  id: string;
  title: string;
  description: string;
  tags: string[];
  theme: ThemeId;
  /** Bo'sh bo'lsa — "Loyihani ko'rish" tugmasi chiqmaydi */
  projectUrl: string;
}

export interface Database {
  profile: Profile;
  socials: SocialItem[];
  marketplaces: MarketplaceItem[];
  projects: ProjectItem[];
}
