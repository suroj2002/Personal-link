"use client";

import { usePathname, useRouter } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/i18n";

/**
 * Til almashtirgich (UZ / RU / EN).
 * Tanlangan tilni cookie'ga yozadi va sahifani yangilaydi.
 */
export default function LanguageToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const pathname = usePathname();

  const select = (next: Locale) => {
    if (next === locale) return;
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    if (typeof window !== "undefined" && window.location.search.includes("lang=")) {
      router.replace(pathname);
    }
    router.refresh();
  };

  return (
    <div
      role="group"
      aria-label="Language"
      className="flex h-10 items-center gap-0.5 rounded-full border border-zinc-200 bg-white/90 p-1 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95"
    >
      {LOCALES.map((item) => {
        const active = item.id === locale;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => select(item.id)}
            aria-pressed={active}
            title={item.label}
            className={`h-full rounded-full px-2.5 text-xs font-semibold transition-all duration-200 ${
              active
                ? "bg-zinc-900 text-white shadow-sm dark:bg-zinc-100 dark:text-zinc-950"
                : "text-zinc-600 hover:text-zinc-900 dark:text-zinc-400 dark:hover:text-zinc-100"
            }`}
          >
            {item.short}
          </button>
        );
      })}
    </div>
  );
}
