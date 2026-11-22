import { ArrowUpRight } from "lucide-react";
import { pickText, type Locale } from "@/lib/i18n";
import type { MarketplaceItem, Profile } from "@/lib/types";
import { findMarketplace, findSocial } from "@/data/catalog";
import CatalogIconView from "./CatalogIconView";

/**
 * Asosiy aksent kontakt tugmasi (masalan, Telegram orqali bog'lanish).
 */
export function ContactHighlightCard({
  contact,
  locale,
}: {
  contact: Profile["contact"];
  locale: Locale;
}) {
  if (!contact.url.trim()) return null;
  const telegram = findSocial("telegram");
  const label = pickText(contact.label, locale);
  const description = pickText(contact.description, locale);

  return (
    <a
      href={contact.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-4 rounded-2xl border border-sky-400/40 bg-gradient-to-r from-sky-500 to-blue-600 p-4 text-white shadow-lg shadow-sky-500/20 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:shadow-xl hover:shadow-sky-500/30 active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 animate-fade-up"
    >
      <span className="flex size-11 shrink-0 items-center justify-center rounded-xl bg-white/20">
        {telegram && <CatalogIconView icon={telegram.icon} className="size-5" />}
      </span>

      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{label}</span>
        {description && (
          <span className="mt-0.5 block text-sm leading-snug text-white/80">{description}</span>
        )}
      </span>

      <ArrowUpRight
        aria-hidden="true"
        className="size-5 shrink-0 text-white transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5"
      />
    </a>
  );
}

/**
 * Frilans birjasi kartasi — catalog.ts dan brend rangi va SVG/monogramma ikonkasi olinadi.
 */
export function MarketplaceCard({
  item,
  locale,
  index = 0,
}: {
  item: MarketplaceItem;
  locale: Locale;
  index?: number;
}) {
  const entry = findMarketplace(item.platform);
  if (!entry) return null;
  const description = pickText(item.description, locale);

  return (
    <a
      href={item.url}
      target="_blank"
      rel="noopener noreferrer"
      className="group flex items-center gap-4 rounded-2xl border border-border bg-card p-4 transition-all duration-200 ease-out hover:-translate-y-0.5 hover:border-border-hover hover:bg-card-hover active:scale-[0.98] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-500 animate-fade-up"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      {/* Brend rangidagi ikonka */}
      <span
        className="flex size-11 shrink-0 items-center justify-center rounded-xl border text-sm font-bold"
        style={{
          color: entry.color,
          backgroundColor: `${entry.color}14`,
          borderColor: `${entry.color}33`,
        }}
      >
        <CatalogIconView icon={entry.icon} className="size-5 text-sm" />
      </span>

      {/* Birja nomi va izoh */}
      <span className="min-w-0 flex-1">
        <span className="block truncate font-semibold">{entry.name}</span>
        {description && (
          <span className="mt-0.5 block text-sm leading-snug text-muted">{description}</span>
        )}
      </span>

      {/* O'ng tomondagi strelka */}
      <ArrowUpRight
        aria-hidden="true"
        className="size-5 shrink-0 text-muted transition-all duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground"
      />
    </a>
  );
}
