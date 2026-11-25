"use client";

import { useEffect, useState, useTransition } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LOCALES, type Locale } from "@/lib/i18n";

/**
 * Til almashtirgich (UZ / RU / EN).
 * Optimistik holat va useTransition bilan darhol javob beradi, qotib qolmaydi.
 */
export default function LanguageToggle({ locale }: { locale: Locale }) {
  const router = useRouter();
  const pathname = usePathname();
  const [activeLocale, setActiveLocale] = useState<Locale>(locale);
  const [isPending, startTransition] = useTransition();

  useEffect(() => {
    setActiveLocale(locale);
  }, [locale]);

  const select = (next: Locale) => {
    if (next === activeLocale) return;
    setActiveLocale(next);
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    startTransition(() => {
      if (typeof window !== "undefined" && window.location.search.includes("lang=")) {
        router.replace(pathname, { scroll: false });
      } else {
        router.refresh();
      }
    });
  };

  return (
    <div
      role="group"
      aria-label="Language"
      aria-busy={isPending}
      className="flex h-10 items-center gap-0.5 rounded-full border border-zinc-200 bg-white/90 p-1 shadow-sm backdrop-blur dark:border-zinc-700 dark:bg-zinc-900/95"
    >
      {LOCALES.map((item) => {
        const active = item.id === activeLocale;
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => select(item.id)}
            aria-pressed={active}
            title={item.label}
            className={`h-full rounded-full px-2.5 text-xs font-semibold transition-all duration-150 ${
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
