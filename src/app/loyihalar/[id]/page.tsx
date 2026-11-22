import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, ArrowUpRight, ExternalLink } from "lucide-react";
import { readDb } from "@/lib/db";
import { getDict, pickSlide, pickText } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale";
import LanguageToggle from "@/components/LanguageToggle";
import ThemeToggle from "@/components/ThemeToggle";

export const dynamic = "force-dynamic";

export default async function CategoryProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [{ projects }, locale] = await Promise.all([readDb(), getServerLocale(sp?.lang)]);
  const category = projects.find((p) => p.id === id);

  if (!category || !category.showcaseItems || category.showcaseItems.length === 0) {
    notFound();
  }

  const dict = getDict(locale);
  const categoryTitle = pickText(category.title, locale);
  const categoryDesc = pickText(category.description, locale);

  return (
    <>
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <LanguageToggle locale={locale} />
        <ThemeToggle
          lightLabel={dict.common.lightMode}
          darkLabel={dict.common.darkMode}
          switchToLight={dict.common.switchToLight}
          switchToDark={dict.common.switchToDark}
        />
      </div>

      <main className="mx-auto w-full max-w-5xl px-4 pt-20 pb-12 sm:px-6 lg:py-14">
        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <Link
              href="/"
              className="inline-flex items-center gap-1.5 rounded-xl border border-border bg-card px-3 py-1.5 text-xs font-medium text-muted transition-colors hover:text-foreground"
            >
              <ArrowLeft className="size-3.5" aria-hidden="true" />
              {dict.showcase.backHome}
            </Link>
            <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">
              {categoryTitle} — {dict.showcase.projectsSuffix}
            </h1>
            {categoryDesc && <p className="mt-1.5 text-sm text-muted">{categoryDesc}</p>}
          </div>
        </div>

        <div className="space-y-10">
          {category.showcaseItems.map((item) => {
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
                  <div className="bg-slate-50">
                    <iframe
                      key={`${item.id}-${slide.slideLocale}`}
                      srcDoc={slide.html}
                      title={itemTitle}
                      className="h-[680px] w-full border-0 sm:h-[640px]"
                    />
                  </div>
                ) : slide?.kind === "url" ? (
                  <div className="bg-slate-50">
                    <iframe
                      key={`${item.id}-${slide.slideLocale}`}
                      src={slide.url}
                      title={itemTitle}
                      className="h-[680px] w-full border-0 sm:h-[640px]"
                    />
                  </div>
                ) : null}
              </section>
            );
          })}
        </div>
      </main>
    </>
  );
}
