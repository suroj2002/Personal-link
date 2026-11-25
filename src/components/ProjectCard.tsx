import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { formatProjectPrice, getDict, pickText, type Locale } from "@/lib/i18n";
import type { ProjectItem } from "@/lib/types";
import { getTheme } from "@/lib/themes";

/**
 * Xizmat va loyiha kartasi:
 * - Joriy tilga mos sarlavha, tavsif, texnologiya teglari va taxminiy narx oralig'i
 * - Agar bo'lim ichida yuklangan loyihalar (showcaseItems) bo'lsa -> /loyihalar/[id] sahifasiga o'tadi
 * - Aks holda agar projectUrl bo'lsa -> "Loyihani ko'rish ↗" havolasi chiqadi
 */
export default function ProjectCard({
  project,
  locale,
}: {
  project: ProjectItem;
  locale: Locale;
}) {
  const theme = getTheme(project.theme);
  const dict = getDict(locale);
  const title = pickText(project.title, locale);
  const description = pickText(project.description, locale);
  const price = formatProjectPrice(project.pricing, locale);
  const count = project.showcaseItems?.length ?? 0;
  const hasProjects = count > 0;
  const hasUrl = !hasProjects && Boolean(project.projectUrl && project.projectUrl.trim().length > 0);

  const cardContent = (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 transition-all duration-200 ease-out animate-fade-up hover:-translate-y-0.5 ${
        hasProjects ? "cursor-pointer" : ""
      } ${theme.border}`}
    >
      <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.bar}`} />

      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.15] ${theme.glow}`}
      />

      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 text-sm leading-relaxed text-muted">{description}</p>

      {project.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <li key={tag} className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${theme.tag}`}>
              {tag}
            </li>
          ))}
        </ul>
      )}

      {(price || hasProjects || hasUrl) && (
        <div className="mt-auto pt-4">
          {price && (
            <div className="flex flex-wrap items-baseline gap-x-2 gap-y-0.5 border-t border-border/60 pt-3 text-xs">
              <span className="text-muted">{dict.home.estimatedPrice}:</span>
              {price.usd && <span className="font-semibold text-foreground">{price.usd}</span>}
              {price.local && (
                <span className="text-[11px] text-muted">
                  {price.usd ? `(~${price.local})` : price.local}
                </span>
              )}
            </div>
          )}

          {hasProjects && (
            <div className={price ? "mt-3" : "border-t border-border/60 pt-3"}>
              <span
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200 ${theme.button}`}
              >
                {dict.home.projectsLabel} ({count})
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </span>
            </div>
          )}

          {hasUrl && (
            <div className={price ? "mt-3" : "border-t border-border/60 pt-3"}>
              <a
                href={project.projectUrl}
                target="_blank"
                rel="noopener noreferrer"
                className={`inline-flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-semibold transition-all duration-200 active:scale-95 ${theme.button}`}
              >
                {dict.home.viewProject}
                <ArrowUpRight className="size-3.5" aria-hidden="true" />
              </a>
            </div>
          )}
        </div>
      )}
    </article>
  );

  if (!hasProjects) {
    return cardContent;
  }

  return (
    <Link href={`/loyihalar/${project.id}`} className="block h-full focus:outline-none">
      {cardContent}
    </Link>
  );
}
