import type { Locale } from "./i18n";
import type { ThemeId } from "./types";

/**
 * Loyiha kartalari uchun rang mavzulari.
 * Tailwind klasslari to'liq yozilgan (dinamik yig'ilmagan), shuning uchun
 * Tailwind ularni build vaqtida topadi.
 */
export interface Theme {
  labels: Record<Locale, string>;
  /** Admin palitrasidagi namuna doirasi */
  swatch: string;
  /** Karta hoshiyasi */
  border: string;
  /** Yuqoridagi ingichka gradient chiziq */
  bar: string;
  /** Burchakdagi yumshoq nur (glow) */
  glow: string;
  /** Texnologiya teglari */
  tag: string;
  /** "Loyihani ko'rish" tugmasi */
  button: string;
}

export const THEMES: Record<ThemeId, Theme> = {
  blue: {
    labels: { uz: "Ko'k", ru: "Синий", en: "Blue" },
    swatch: "bg-gradient-to-br from-blue-500 to-indigo-500",
    border: "border-blue-500/20 hover:border-blue-500/50",
    bar: "from-blue-500 to-indigo-500",
    glow: "bg-blue-500",
    tag: "border-blue-500/30 bg-blue-500/10 text-blue-700 dark:text-blue-300",
    button: "bg-blue-500/10 text-blue-700 hover:bg-blue-500/20 dark:text-blue-300",
  },
  green: {
    labels: { uz: "Yashil", ru: "Зелёный", en: "Green" },
    swatch: "bg-gradient-to-br from-emerald-500 to-teal-500",
    border: "border-emerald-500/20 hover:border-emerald-500/50",
    bar: "from-emerald-500 to-teal-500",
    glow: "bg-emerald-500",
    tag: "border-emerald-500/30 bg-emerald-500/10 text-emerald-700 dark:text-emerald-300",
    button: "bg-emerald-500/10 text-emerald-700 hover:bg-emerald-500/20 dark:text-emerald-300",
  },
  purple: {
    labels: { uz: "Binafsha", ru: "Фиолетовый", en: "Purple" },
    swatch: "bg-gradient-to-br from-violet-500 to-fuchsia-500",
    border: "border-violet-500/20 hover:border-violet-500/50",
    bar: "from-violet-500 to-fuchsia-500",
    glow: "bg-violet-500",
    tag: "border-violet-500/30 bg-violet-500/10 text-violet-700 dark:text-violet-300",
    button: "bg-violet-500/10 text-violet-700 hover:bg-violet-500/20 dark:text-violet-300",
  },
  orange: {
    labels: { uz: "To'q sariq", ru: "Оранжевый", en: "Orange" },
    swatch: "bg-gradient-to-br from-orange-500 to-amber-500",
    border: "border-orange-500/20 hover:border-orange-500/50",
    bar: "from-orange-500 to-amber-500",
    glow: "bg-orange-500",
    tag: "border-orange-500/30 bg-orange-500/10 text-orange-700 dark:text-orange-300",
    button: "bg-orange-500/10 text-orange-700 hover:bg-orange-500/20 dark:text-orange-300",
  },
  pink: {
    labels: { uz: "Pushti", ru: "Розовый", en: "Pink" },
    swatch: "bg-gradient-to-br from-pink-500 to-rose-500",
    border: "border-pink-500/20 hover:border-pink-500/50",
    bar: "from-pink-500 to-rose-500",
    glow: "bg-pink-500",
    tag: "border-pink-500/30 bg-pink-500/10 text-pink-700 dark:text-pink-300",
    button: "bg-pink-500/10 text-pink-700 hover:bg-pink-500/20 dark:text-pink-300",
  },
  cyan: {
    labels: { uz: "Moviy", ru: "Голубой", en: "Cyan" },
    swatch: "bg-gradient-to-br from-cyan-500 to-sky-500",
    border: "border-cyan-500/20 hover:border-cyan-500/50",
    bar: "from-cyan-500 to-sky-500",
    glow: "bg-cyan-500",
    tag: "border-cyan-500/30 bg-cyan-500/10 text-cyan-700 dark:text-cyan-300",
    button: "bg-cyan-500/10 text-cyan-700 hover:bg-cyan-500/20 dark:text-cyan-300",
  },
  red: {
    labels: { uz: "Qizil", ru: "Красный", en: "Red" },
    swatch: "bg-gradient-to-br from-red-500 to-orange-600",
    border: "border-red-500/20 hover:border-red-500/50",
    bar: "from-red-500 to-orange-600",
    glow: "bg-red-500",
    tag: "border-red-500/30 bg-red-500/10 text-red-700 dark:text-red-300",
    button: "bg-red-500/10 text-red-700 hover:bg-red-500/20 dark:text-red-300",
  },
  amber: {
    labels: { uz: "Oltin", ru: "Золотой", en: "Amber" },
    swatch: "bg-gradient-to-br from-amber-400 to-yellow-500",
    border: "border-amber-500/20 hover:border-amber-500/50",
    bar: "from-amber-400 to-yellow-500",
    glow: "bg-amber-500",
    tag: "border-amber-500/30 bg-amber-500/10 text-amber-700 dark:text-amber-300",
    button: "bg-amber-500/10 text-amber-700 hover:bg-amber-500/20 dark:text-amber-300",
  },
};

export const THEME_IDS = Object.keys(THEMES) as ThemeId[];

export const getTheme = (id: string): Theme => THEMES[id as ThemeId] ?? THEMES.blue;
