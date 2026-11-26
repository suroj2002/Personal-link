"use client";

import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from "react";
import type { Locale } from "@/lib/i18n";

interface LocaleContextValue {
  locale: Locale;
  setLocale: (next: Locale) => void;
}

const LocaleContext = createContext<LocaleContextValue | null>(null);

/**
 * Sahifa tilini (UZ / RU / EN) keshikishsiz (0ms) almashtirish uchun Client Context.
 * Dastlabki qiymat serverdan (cookie yoki ?lang=) keladi; o'zgartirilganda cookie va DOM darhol yangilanadi.
 */
export function LocaleProvider({
  initialLocale,
  children,
}: {
  initialLocale: Locale;
  children: ReactNode;
}) {
  const [locale, setLocaleState] = useState<Locale>(initialLocale);

  useEffect(() => {
    setLocaleState(initialLocale);
  }, [initialLocale]);

  const setLocale = useCallback((next: Locale) => {
    setLocaleState(next);
    document.cookie = `locale=${next}; path=/; max-age=31536000; samesite=lax`;
    document.documentElement.lang = next;
    if (typeof window !== "undefined" && window.location.search.includes("lang=")) {
      const url = new URL(window.location.href);
      url.searchParams.delete("lang");
      window.history.replaceState(null, "", url.pathname + url.search + url.hash);
    }
  }, []);

  return <LocaleContext.Provider value={{ locale, setLocale }}>{children}</LocaleContext.Provider>;
}

/** Joriy til kontekstini olish (LocaleProvider dan tashqarida bo'lsa null qaytaradi) */
export function useLocaleContext(): LocaleContextValue | null {
  return useContext(LocaleContext);
}
