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
      className="flex h-10 items-center gap-0.5 rounded-full border border-border bg-card/80 p-1 backdrop-blur"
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
                ? "bg-foreground text-background shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            {item.short}
          </button>
        );
      })}
    </div>
  );
}
