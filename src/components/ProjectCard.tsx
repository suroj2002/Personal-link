import { ArrowUpRight } from "lucide-react";
import { getDict, pickText, type Locale } from "@/lib/i18n";
import type { ProjectItem } from "@/lib/types";
import { getTheme } from "@/lib/themes";

/**
 * Xizmat va loyiha kartasi:
 * - Joriy tilga mos sarlavha va tavsif (fallback bilan)
 * - O'ziga xos rang mavzusi
 * - SHARTLI havola: agar project.projectUrl bo'sh bo'lsa, link/tugma chiqmaydi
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
  const hasUrl = Boolean(project.projectUrl && project.projectUrl.trim().length > 0);

  return (
    <article
      className={`group relative flex h-full flex-col overflow-hidden rounded-2xl border bg-card p-5 transition-all duration-200 ease-out hover:-translate-y-0.5 animate-fade-up ${theme.border}`}
    >
      {/* Yuqoridagi ingichka rangli gradient chiziq */}
      <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.bar}`} />

      {/* Burchakdagi yumshoq atmosfera nuri */}
      <div
        aria-hidden="true"
        className={`pointer-events-none absolute -top-10 -right-10 size-28 rounded-full opacity-[0.07] blur-2xl transition-opacity duration-300 group-hover:opacity-[0.15] ${theme.glow}`}
      />

      {/* Sarlavha va tavsif */}
      <h3 className="text-base font-semibold tracking-tight">{title}</h3>
      <p className="mt-2 flex-1 text-sm leading-relaxed text-muted">{description}</p>

      {/* Rangli texnologiya teglari */}
      {project.tags.length > 0 && (
        <ul className="mt-4 flex flex-wrap gap-1.5">
          {project.tags.map((tag) => (
            <li key={tag} className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${theme.tag}`}>
              {tag}
            </li>
          ))}
        </ul>
      )}

      {/* SHARTLI "Loyihani ko'rish ↗" tugmasi — faqat projectUrl mavjud bo'lganda */}
      {hasUrl && (
        <div className="mt-4 border-t border-border/60 pt-3">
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
    </article>
  );
}
