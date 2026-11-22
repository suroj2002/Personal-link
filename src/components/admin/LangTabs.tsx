"use client";

import { LOCALES, type Locale } from "@/lib/i18n";

interface LangTabsProps {
  value: Locale;
  onChange: (lang: Locale) => void;
  /** Har bir til to'ldirilgan-to'ldirilmaganini ko'rsatish uchun ixtiyoriy holat */
  filled?: Partial<Record<Locale, boolean>>;
}

/**
 * Admin formalarida 3 til (O'zbekcha / Русский / English) o'rtasida
 * almashish uchun qulay tablar paneli.
 */
export default function LangTabs({ value, onChange, filled }: LangTabsProps) {
  return (
    <div className="inline-flex flex-wrap items-center gap-1 rounded-xl border border-border bg-background p-1">
      {LOCALES.map((item) => {
        const active = value === item.id;
        const isFilled = filled?.[item.id];
        return (
          <button
            key={item.id}
            type="button"
            onClick={() => onChange(item.id)}
            className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
              active
                ? "bg-foreground text-background shadow-sm"
                : "text-muted hover:text-foreground"
            }`}
          >
            <span>{item.label}</span>
            {filled && (
              <span
                className={`size-1.5 rounded-full ${
                  isFilled
                    ? active
                      ? "bg-emerald-400"
                      : "bg-emerald-500"
                    : active
                      ? "bg-background/30"
                      : "bg-border"
                }`}
              />
            )}
          </button>
        );
      })}
    </div>
  );
}
