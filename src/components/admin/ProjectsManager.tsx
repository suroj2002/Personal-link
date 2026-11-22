"use client";

import { useState, useTransition } from "react";
import { ArrowUpRight, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import { LOCALES, pickText, type Dictionary, type Locale, type LocalizedText } from "@/lib/i18n";
import type { Database, ProjectItem, ThemeId } from "@/lib/types";
import { getTheme, THEME_IDS, THEMES } from "@/lib/themes";
import { deleteProjectAction, upsertProjectAction } from "@/app/admin/actions";
import LangTabs from "./LangTabs";

interface ProjectsManagerProps {
  projects: ProjectItem[];
  locale: Locale;
  dict: Dictionary["admin"];
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

interface Draft {
  id?: string;
  title: LocalizedText;
  description: LocalizedText;
  tagsText: string;
  theme: ThemeId;
  projectUrl: string;
}

const emptyText = (): LocalizedText => ({ uz: "", ru: "", en: "" });

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";

export default function ProjectsManager({
  projects,
  locale,
  dict,
  onSaved,
  onError,
}: ProjectsManagerProps) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [editLang, setEditLang] = useState<Locale>(locale);
  const [pending, startTransition] = useTransition();
  const t = dict.projects;

  const openNew = () => {
    setEditLang(locale);
    setEditing({
      title: emptyText(),
      description: emptyText(),
      tagsText: "",
      theme: "blue",
      projectUrl: "",
    });
  };

  const openEdit = (p: ProjectItem) => {
    setEditLang(locale);
    setEditing({
      id: p.id,
      title: { ...p.title },
      description: { ...p.description },
      tagsText: p.tags.join(", "),
      theme: p.theme,
      projectUrl: p.projectUrl,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const tags = editing.tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await upsertProjectAction({
        id: editing.id,
        title: editing.title,
        description: editing.description,
        tags,
        theme: editing.theme,
        projectUrl: editing.projectUrl,
      });
      if (res.ok && res.db) {
        onSaved(res.db, editing.id ? t.updatedMsg : t.savedMsg);
        setEditing(null);
      } else {
        onError(res.error ?? dict.errors.saveFailed);
      }
    });
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`"${title}" ${t.confirmDelete}`)) return;
    startTransition(async () => {
      const res = await deleteProjectAction(id);
      if (res.ok && res.db) {
        onSaved(res.db, t.deletedMsg);
      } else {
        onError(res.error ?? dict.errors.deleteFailed);
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Sarlavha va qo'shish tugmasi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">{t.title}</h2>
          <p className="text-xs text-muted">{t.subtitle}</p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background transition-all hover:opacity-90 active:scale-95"
        >
          <Plus className="size-4" aria-hidden="true" />
          {dict.actions.addNew}
        </button>
      </div>

      {/* Qo'shish / tahrirlash formasi */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-6 animate-fade-up"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">{editing.id ? t.formEdit : t.formNew}</h3>
            <div className="flex items-center gap-2">
              <LangTabs
                value={editLang}
                onChange={setEditLang}
                filled={{
                  uz: Boolean(editing.title.uz.trim()),
                  ru: Boolean(editing.title.ru.trim()),
                  en: Boolean(editing.title.en.trim()),
                }}
              />
              <button
                type="button"
                onClick={() => setEditing(null)}
                aria-label={dict.actions.cancel}
                className="rounded-lg p-1 text-muted hover:bg-card-hover hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pr-title" className="mb-1.5 block text-xs font-medium text-muted">
                {t.fieldTitle} ({editLang.toUpperCase()}) *
              </label>
              <input
                id="pr-title"
                value={editing.title[editLang]}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    title: { ...editing.title, [editLang]: e.target.value },
                  })
                }
                placeholder={t.fieldTitlePlaceholder}
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pr-desc" className="mb-1.5 block text-xs font-medium text-muted">
                {t.fieldDesc} ({editLang.toUpperCase()})
              </label>
              <textarea
                id="pr-desc"
                rows={3}
                value={editing.description[editLang]}
                onChange={(e) =>
                  setEditing({
                    ...editing,
                    description: { ...editing.description, [editLang]: e.target.value },
                  })
                }
                placeholder={t.fieldDescPlaceholder}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="pr-tags" className="mb-1.5 block text-xs font-medium text-muted">
                {t.fieldTags}
              </label>
              <input
                id="pr-tags"
                value={editing.tagsText}
                onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                placeholder={t.fieldTagsPlaceholder}
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="pr-url" className="mb-1.5 block text-xs font-medium text-muted">
                {t.fieldUrl}
              </label>
              <input
                id="pr-url"
                value={editing.projectUrl}
                onChange={(e) => setEditing({ ...editing, projectUrl: e.target.value })}
                placeholder={t.fieldUrlPlaceholder}
                className={inputCls}
              />
            </div>

            {/* Rang mavzusi palitrasi */}
            <div className="sm:col-span-2">
              <span className="mb-2 block text-xs font-medium text-muted">{t.fieldTheme}</span>
              <div className="flex flex-wrap gap-2">
                {THEME_IDS.map((id) => {
                  const th = THEMES[id];
                  const active = editing.theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      onClick={() => setEditing({ ...editing, theme: id })}
                      className={`inline-flex items-center gap-2 rounded-xl border px-3 py-1.5 text-xs font-medium transition-all ${
                        active
                          ? "border-foreground bg-background text-foreground shadow-sm"
                          : "border-border bg-background/50 text-muted hover:border-border-hover hover:text-foreground"
                      }`}
                    >
                      <span className={`flex size-4 items-center justify-center rounded-full ${th.swatch}`}>
                        {active && <Check className="size-2.5 text-white" strokeWidth={3} />}
                      </span>
                      {th.labels[locale]}
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-muted hover:text-foreground"
            >
              {dict.actions.cancel}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50"
            >
              {pending ? dict.actions.saving : dict.actions.save}
            </button>
          </div>
        </form>
      )}

      {/* Mavjud kartalar ro'yxati */}
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          {t.empty}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {projects.map((p) => {
            const theme = getTheme(p.theme);
            const hasUrl = Boolean(p.projectUrl?.trim());
            const displayTitle = pickText(p.title, locale);
            const displayDesc = pickText(p.description, locale);

            return (
              <div
                key={p.id}
                className={`relative flex flex-col overflow-hidden rounded-2xl border bg-card p-5 ${theme.border}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.bar}`} />

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{displayTitle}</h3>
                    {/* Qaysi tillar to'ldirilgani */}
                    <div className="mt-1 flex gap-1">
                      {LOCALES.map((l) => {
                        const ok = Boolean(p.title[l.id]?.trim());
                        return (
                          <span
                            key={l.id}
                            className={`rounded px-1.5 py-0.5 text-[10px] font-semibold ${
                              ok
                                ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                : "bg-background text-muted/50"
                            }`}
                          >
                            {l.short}
                          </span>
                        );
                      })}
                    </div>
                  </div>

                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label={dict.actions.edit}
                      className="rounded-lg p-1.5 text-muted transition-colors hover:bg-background hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, displayTitle)}
                      disabled={pending}
                      aria-label={dict.actions.delete}
                      className="rounded-lg p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-2 flex-1 text-xs leading-relaxed text-muted">{displayDesc}</p>

                {p.tags.length > 0 && (
                  <ul className="mt-3 flex flex-wrap gap-1.5">
                    {p.tags.map((tag) => (
                      <li key={tag} className={`rounded-md border px-2 py-0.5 text-[11px] font-medium ${theme.tag}`}>
                        {tag}
                      </li>
                    ))}
                  </ul>
                )}

                <div className="mt-3 border-t border-border/60 pt-2.5 text-[11px]">
                  {hasUrl ? (
                    <span className="inline-flex items-center gap-1 text-foreground/80">
                      <ArrowUpRight className="size-3" />
                      {t.linkPrefix} <span className="truncate max-w-[200px] text-muted">{p.projectUrl}</span>
                    </span>
                  ) : (
                    <span className="text-muted/70">{t.noLinkNote}</span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
