/**
 * ============================================================
 *  TAYYOR KATALOG: frilans birjalari va ijtimoiy tarmoqlar
 * ============================================================
 *  Admin panelda faqat shu ro'yxatdan tanlanadi. Yangi platforma
 *  qo'shish uchun tegishli massivga yangi obyekt qo'shing.
 *
 *  Ikonka turlari:
 *   - "fill"   — to'ldirilgan SVG path (24x24 viewBox)
 *   - "stroke" — chiziqli SVG path (24x24 viewBox)
 *   - "text"   — brend monogrammasi (qisqa harflar)
 * ============================================================
 */

import type { LocalizedText } from "@/lib/i18n";

export type CatalogIcon =
  | { type: "fill"; paths: string[] }
  | { type: "stroke"; paths: string[] }
  | { type: "text"; text: string };

export interface CatalogEntry {
  id: string;
  name: string;
  /** Brend rangi (HEX) */
  color: string;
  icon: CatalogIcon;
  /** Admin formadagi namuna havola */
  placeholder: string;
  /** Birja qo'shilganda avtomatik taklif qilinadigan 3 tilli izoh */
  defaultDescription?: LocalizedText;
}

/* ---------------- Ijtimoiy tarmoqlar ---------------- */
export const SOCIAL_CATALOG: CatalogEntry[] = [
  {
    id: "github",
    name: "GitHub",
    color: "#24292F",
    placeholder: "https://github.com/username",
    icon: {
      type: "fill",
      paths: [
        "M12 .5C5.65.5.5 5.65.5 12a11.5 11.5 0 0 0 7.86 10.92c.58.1.79-.25.79-.56v-2c-3.2.7-3.88-1.37-3.88-1.37-.52-1.33-1.28-1.69-1.28-1.69-1.05-.71.08-.7.08-.7 1.16.08 1.77 1.19 1.77 1.19 1.03 1.77 2.7 1.26 3.36.96.1-.75.4-1.26.73-1.55-2.55-.29-5.24-1.28-5.24-5.68 0-1.26.45-2.28 1.19-3.09-.12-.29-.52-1.46.11-3.05 0 0 .97-.31 3.17 1.18a11 11 0 0 1 5.77 0c2.2-1.49 3.17-1.18 3.17-1.18.63 1.59.23 2.76.11 3.05.74.81 1.19 1.83 1.19 3.09 0 4.41-2.69 5.38-5.26 5.67.41.36.78 1.06.78 2.14v3.17c0 .31.21.67.8.56A11.5 11.5 0 0 0 23.5 12C23.5 5.65 18.35.5 12 .5Z",
      ],
    },
  },
  {
    id: "telegram",
    name: "Telegram",
    color: "#26A5E4",
    placeholder: "https://t.me/username",
    icon: {
      type: "fill",
      paths: [
        "M21.94 4.3 18.7 19.58c-.24 1.08-.88 1.35-1.79.84l-4.94-3.64-2.38 2.29c-.26.26-.48.48-.99.48l.35-5.03 9.15-8.27c.4-.35-.09-.55-.62-.2L6.17 13.17 1.3 11.65c-1.06-.33-1.08-1.06.22-1.57L20.55 2.75c.88-.33 1.65.2 1.39 1.55Z",
      ],
    },
  },
  {
    id: "linkedin",
    name: "LinkedIn",
    color: "#0A66C2",
    placeholder: "https://linkedin.com/in/username",
    icon: {
      type: "fill",
      paths: [
        "M20.45 20.45h-3.55v-5.57c0-1.33-.03-3.04-1.85-3.04-1.86 0-2.14 1.45-2.14 2.94v5.67H9.36V9h3.41v1.56h.05c.48-.9 1.64-1.85 3.37-1.85 3.6 0 4.27 2.37 4.27 5.46v6.28ZM5.34 7.43a2.06 2.06 0 1 1 0-4.12 2.06 2.06 0 0 1 0 4.12ZM7.12 20.45H3.56V9h3.56v11.45ZM22.22 0H1.77C.79 0 0 .77 0 1.73v20.54C0 23.23.79 24 1.77 24h20.45c.98 0 1.78-.77 1.78-1.73V1.73C24 .77 23.2 0 22.22 0Z",
      ],
    },
  },
  {
    id: "instagram",
    name: "Instagram",
    color: "#E4405F",
    placeholder: "https://instagram.com/username",
    icon: {
      type: "stroke",
      paths: [
        "M7 2h10a5 5 0 0 1 5 5v10a5 5 0 0 1-5 5H7a5 5 0 0 1-5-5V7a5 5 0 0 1 5-5Z",
        "M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37Z",
        "M17.5 6.5h.01",
      ],
    },
  },
  {
    id: "youtube",
    name: "YouTube",
    color: "#FF0000",
    placeholder: "https://youtube.com/@channel",
    icon: {
      type: "fill",
      paths: [
        "M23.5 6.19a3.02 3.02 0 0 0-2.12-2.14C19.5 3.55 12 3.55 12 3.55s-7.5 0-9.38.5A3.02 3.02 0 0 0 .5 6.19C0 8.07 0 12 0 12s0 3.93.5 5.81a3.02 3.02 0 0 0 2.12 2.14c1.87.5 9.38.5 9.38.5s7.5 0 9.38-.5a3.02 3.02 0 0 0 2.12-2.14C24 15.93 24 12 24 12s0-3.93-.5-5.81ZM9.55 15.57V8.43L15.82 12l-6.27 3.57Z",
      ],
    },
  },
  {
    id: "x",
    name: "X (Twitter)",
    color: "#000000",
    placeholder: "https://x.com/username",
    icon: {
      type: "fill",
      paths: [
        "M18.9 1.15h3.68l-8.04 9.19L24 22.85h-7.41l-5.8-7.59-6.64 7.59H.47l8.6-9.83L0 1.15h7.59l5.24 6.93 6.07-6.93Zm-1.29 19.5h2.04L6.49 3.24H4.3l13.31 17.41Z",
      ],
    },
  },
  {
    id: "discord",
    name: "Discord",
    color: "#5865F2",
    placeholder: "https://discord.gg/invite",
    icon: {
      type: "fill",
      paths: [
        "M20.32 4.37a19.8 19.8 0 0 0-4.89-1.52.07.07 0 0 0-.08.04c-.21.38-.44.87-.6 1.25a18.27 18.27 0 0 0-5.49 0 12.64 12.64 0 0 0-.62-1.25.08.08 0 0 0-.08-.04 19.74 19.74 0 0 0-4.88 1.52.07.07 0 0 0-.04.03C.53 9.05-.32 13.58.1 18.06a.08.08 0 0 0 .03.05 19.9 19.9 0 0 0 6 3.03.08.08 0 0 0 .08-.03c.46-.63.87-1.3 1.23-1.99a.08.08 0 0 0-.04-.1 13.1 13.1 0 0 1-1.87-.9.08.08 0 0 1-.01-.12c.13-.1.25-.2.37-.3a.07.07 0 0 1 .08-.01c3.93 1.79 8.18 1.79 12.06 0a.07.07 0 0 1 .08.01c.12.1.25.2.37.3a.08.08 0 0 1 0 .12c-.6.35-1.22.65-1.88.9a.08.08 0 0 0-.04.1c.36.7.77 1.36 1.23 1.99a.08.08 0 0 0 .08.03 19.84 19.84 0 0 0 6-3.03.08.08 0 0 0 .04-.05c.5-5.18-.84-9.68-3.55-13.66a.06.06 0 0 0-.03-.03ZM8.02 15.33c-1.18 0-2.16-1.09-2.16-2.42 0-1.33.96-2.42 2.16-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.96 2.42-2.16 2.42Zm7.97 0c-1.18 0-2.15-1.09-2.15-2.42 0-1.33.95-2.42 2.15-2.42 1.21 0 2.18 1.1 2.16 2.42 0 1.33-.94 2.42-2.16 2.42Z",
      ],
    },
  },
  {
    id: "behance",
    name: "Behance",
    color: "#1769FF",
    placeholder: "https://behance.net/username",
    icon: { type: "text", text: "Bē" },
  },
  {
    id: "dribbble",
    name: "Dribbble",
    color: "#EA4C89",
    placeholder: "https://dribbble.com/username",
    icon: {
      type: "stroke",
      paths: [
        "M12 2a10 10 0 1 0 0 20 10 10 0 0 0 0-20Z",
        "M19.13 5.09C15.22 9.14 10 10.44 2.25 10.94",
        "M21.75 12.84c-6.62-1.41-12.14 1-16.38 6.32",
        "M8.56 2.75c4.37 6 6 9.42 8 17.72",
      ],
    },
  },
  {
    id: "email",
    name: "Email",
    color: "#EA580C",
    placeholder: "siz@example.com",
    icon: {
      type: "stroke",
      paths: ["M4 4h16a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2Z", "m22 7-8.97 5.7a1.94 1.94 0 0 1-2.06 0L2 7"],
    },
  },
];

/* ---------------- Frilans birjalari ---------------- */
export const MARKETPLACE_CATALOG: CatalogEntry[] = [
  {
    id: "upwork",
    name: "Upwork",
    color: "#14A800",
    placeholder: "https://www.upwork.com/freelancers/~id",
    defaultDescription: {
      uz: "Xalqaro mijozlar bilan ishlash profili",
      ru: "Профиль для работы с международными клиентами",
      en: "Profile for international clients",
    },
    icon: { type: "text", text: "Up" },
  },
  {
    id: "fiverr",
    name: "Fiverr",
    color: "#1DBF73",
    placeholder: "https://www.fiverr.com/username",
    defaultDescription: {
      uz: "Tayyor xizmat paketlari (gig'lar)",
      ru: "Готовые пакеты услуг (гиги)",
      en: "Ready-made service packages (gigs)",
    },
    icon: { type: "text", text: "fi" },
  },
  {
    id: "kwork",
    name: "Kwork",
    color: "#F7A21B",
    placeholder: "https://kwork.ru/user/username",
    defaultDescription: {
      uz: "Tayyor xizmatlar paketlari va mijozlar sharhlari",
      ru: "Готовые пакеты услуг и отзывы клиентов",
      en: "Ready-made service packages and client reviews",
    },
    icon: { type: "text", text: "K" },
  },
  {
    id: "flru",
    name: "FL.ru",
    color: "#2E9E4F",
    placeholder: "https://www.fl.ru/users/username/",
    defaultDescription: {
      uz: "Portfolio va mijozlar sharhlari",
      ru: "Портфолио и отзывы заказчиков",
      en: "Portfolio and client reviews",
    },
    icon: { type: "text", text: "FL" },
  },
  {
    id: "habr",
    name: "Habr Freelance",
    color: "#5E8BA8",
    placeholder: "https://freelance.habr.com/freelancers/username",
    defaultDescription: {
      uz: "Frilans portfoliosi va reytinglar",
      ru: "Портфолио фрилансера и рейтинги",
      en: "Freelance portfolio and ratings",
    },
    icon: { type: "text", text: "H" },
  },
  {
    id: "freelancer",
    name: "Freelancer.com",
    color: "#29B2FE",
    placeholder: "https://www.freelancer.com/u/username",
    defaultDescription: {
      uz: "Xalqaro loyihalar va tanlovlar",
      ru: "Международные проекты и конкурсы",
      en: "International projects and contests",
    },
    icon: { type: "text", text: "F" },
  },
  {
    id: "toptal",
    name: "Toptal",
    color: "#204ECF",
    placeholder: "https://www.toptal.com/resume/username",
    defaultDescription: {
      uz: "Top 3% mutaxassislar tarmog'i",
      ru: "Сеть топ-3% специалистов",
      en: "Network of top 3% talent",
    },
    icon: { type: "text", text: "T" },
  },
  {
    id: "guru",
    name: "Guru",
    color: "#0F75BC",
    placeholder: "https://www.guru.com/freelancers/username",
    defaultDescription: {
      uz: "Frilans profil va ishlar tarixi",
      ru: "Профиль фрилансера и история проектов",
      en: "Freelance profile and work history",
    },
    icon: { type: "text", text: "G" },
  },
  {
    id: "youdo",
    name: "YouDo",
    color: "#E6352B",
    placeholder: "https://youdo.com/u000000",
    defaultDescription: {
      uz: "Buyurtmalar va mijozlar baholari",
      ru: "Заказы и оценки клиентов",
      en: "Orders and client ratings",
    },
    icon: { type: "text", text: "YD" },
  },
  {
    id: "workzilla",
    name: "Workzilla",
    color: "#FF6A13",
    placeholder: "https://work-zilla.com/freelancer/id",
    defaultDescription: {
      uz: "Tezkor kichik topshiriqlar",
      ru: "Быстрые удалённые задачи",
      en: "Quick remote tasks",
    },
    icon: { type: "text", text: "WZ" },
  },
];

export const findSocial = (id: string) => SOCIAL_CATALOG.find((e) => e.id === id);
export const findMarketplace = (id: string) => MARKETPLACE_CATALOG.find((e) => e.id === id);
