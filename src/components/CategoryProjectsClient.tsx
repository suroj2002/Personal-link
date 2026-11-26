"use client";

import Link from "next/link";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { formatProjectPrice, getDict, pickSlide, pickText, type Locale } from "@/lib/i18n";
import type { ProjectItem } from "@/lib/types";
import { LocaleProvider, useLocaleContext } from "./LocaleContext";
import LanguageToggle from "./LanguageToggle";
import ThemeToggle from "./ThemeToggle";
import SlideFrame from "./SlideFrame";

export default function CategoryProjectsClient({
  category,
  initialLocale,
}: {
  category: ProjectItem;
  initialLocale: Locale;
}) {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <CategoryProjectsContent category={category} fallbackLocale={initialLocale} />
    </LocaleProvider>
  );
}

function CategoryProjectsContent({
  category,
  fallbackLocale,
}: {
  category: ProjectItem;
  fallbackLocale: Locale;
}) {
  const locale = useLocaleContext()?.locale ?? fallbackLocale;
  const dict = getDict(locale);
  const categoryTitle = pickText(category.title, locale);
  const categoryDesc = pickText(category.description, locale);
  const price = formatProjectPrice(category.pricing, locale);

  return (
    <div className="min-h-dvh">
      {/* To'liq kenglikdagi sticky header — pastga skroll qilganda hech bir tugmani yopmaydi */}
      <header className="sticky top-0 z-40 border-b border-border/80 bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <Link
            href="/"
            className="inline-flex h-10 items-center gap-1.5 rounded-full border border-zinc-200 bg-white/90 px-3.5 text-xs font-medium text-zinc-800 shadow-sm transition-colors hover:border-zinc-400 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100 dark:hover:border-zinc-500"
          >
            <ArrowLeft className="size-3.5" aria-hidden="true" />
            <span>{dict.showcase.backHome}</span>
          </Link>

          <div className="flex items-center gap-2">
            <LanguageToggle locale={locale} />
            <ThemeToggle
              lightLabel={dict.common.lightMode}
              darkLabel={dict.common.darkMode}
              switchToLight={dict.common.switchToLight}
              switchToDark={dict.common.switchToDark}
            />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-5xl px-4 py-8 sm:px-6 lg:py-10">
        <div className="mb-8">
          <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">
            {categoryTitle} — {dict.showcase.projectsSuffix}
          </h1>
          {categoryDesc && <p className="mt-1.5 text-sm text-muted">{categoryDesc}</p>}
          {price && (
            <div className="mt-3 inline-flex flex-wrap items-baseline gap-x-2 gap-y-0.5 rounded-xl border border-border bg-card px-3.5 py-1.5 text-xs">
              <span className="text-muted">{dict.home.estimatedPrice}:</span>
              {price.usd && <span className="font-semibold text-foreground">{price.usd}</span>}
              {price.local && (
                <span className="text-[11px] text-muted">
                  {price.usd ? `(${price.local})` : price.local}
                </span>
              )}
            </div>
          )}
        </div>

        <div className="space-y-10">
          {(category.showcaseItems ?? []).map((item) => {
            const slide = pickSlide(item.slideHtml, item.embedUrl, locale);
            const slideUrl =
              slide?.kind === "html"
                ? `/api/slides/${category.id}/${item.id}?lang=${slide.slideLocale}`
                : slide?.kind === "url"
                  ? slide.url
                  : undefined;
            const itemTitle = pickText(item.title, locale);
            const itemDesc = pickText(item.description, locale);

            return (
              <section
                key={item.id}
                className="overflow-hidden rounded-3xl border border-border bg-card shadow-sm"
              >
                <div className="flex flex-wrap items-start justify-between gap-4 border-b border-border p-5 sm:p-6">
                  <div className="max-w-2xl">
                    <h2 className="text-lg font-bold tracking-tight sm:text-xl">{itemTitle}</h2>
                    {itemDesc && (
                      <p className="mt-1.5 text-sm leading-relaxed text-muted">{itemDesc}</p>
                    )}
                    {item.tags.length > 0 && (
                      <ul className="mt-3 flex flex-wrap gap-1.5">
                        {item.tags.map((tag) => (
                          <li
                            key={tag}
                            className="rounded-md border border-border bg-background px-2 py-0.5 text-[11px] font-medium text-muted"
                          >
                            {tag}
                          </li>
                        ))}
                      </ul>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {item.liveUrl && (
                      <a
                        href={item.liveUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-emerald-700"
                      >
                        {dict.showcase.openSite}
                        <ExternalLink className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                    {slideUrl && (
                      <a
                        href={slideUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 rounded-xl bg-sky-600 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-sky-700"
                      >
                        {dict.showcase.openSlide}
                        <ArrowUpRight className="size-3.5" aria-hidden="true" />
                      </a>
                    )}
                  </div>
                </div>

                {slide?.kind === "html" ? (
                  <SlideFrame key={`${item.id}-${slide.slideLocale}`} srcDoc={slide.html} title={itemTitle} />
                ) : slide?.kind === "url" ? (
                  <SlideFrame key={`${item.id}-${slide.slideLocale}`} src={slide.url} title={itemTitle} />
                ) : null}
              </section>
            );
          })}
        </div>
      </main>
    </div>
  );
}
