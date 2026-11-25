"use client";

import { useState, useTransition } from "react";
import { ArrowUpRight, Check, FileCode2, Pencil, Plus, Trash2, Upload, X } from "lucide-react";
import { formatProjectPrice, LOCALES, pickText, type Dictionary, type Locale, type LocalizedText } from "@/lib/i18n";
import type { Database, ProjectItem, ProjectPricing, ShowcaseItem, ThemeId } from "@/lib/types";
import { getTheme, THEME_IDS, THEMES } from "@/lib/themes";
import {
  deleteProjectAction,
  deleteShowcaseItemAction,
  upsertProjectAction,
  upsertShowcaseItemAction,
} from "@/app/admin/actions";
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
  pricing: ProjectPricing;
}

interface ShowcaseDraft {
  id?: string;
  categoryId: string;
  categoryTitle: string;
  title: LocalizedText;
  description: LocalizedText;
  tagsText: string;
  liveUrl: string;
  slideHtml: LocalizedText;
  embedUrl: LocalizedText;
  fileNames: LocalizedText;
}

const emptyText = (): LocalizedText => ({ uz: "", ru: "", en: "" });

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";

function hasSlideForLang(item: ShowcaseItem, lang: Locale): boolean {
  return Boolean(item.slideHtml?.[lang]?.trim() || item.embedUrl?.[lang]?.trim());
}

export default function ProjectsManager({
  projects,
  locale,
  dict,
  onSaved,
  onError,
}: ProjectsManagerProps) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [editLang, setEditLang] = useState<Locale>(locale);

  const [showcaseDraft, setShowcaseDraft] = useState<ShowcaseDraft | null>(null);
  const [showcaseLang, setShowcaseLang] = useState<Locale>(locale);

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
      pricing: { usd: "", uz: "", ru: "" },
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
      pricing: {
        usd: p.pricing?.usd ?? "",
        uz: p.pricing?.uz ?? "",
        ru: p.pricing?.ru ?? "",
      },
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
        pricing: editing.pricing,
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

  const openAddShowcase = (p: ProjectItem) => {
    setShowcaseLang(locale);
    setShowcaseDraft({
      categoryId: p.id,
      categoryTitle: pickText(p.title, locale),
      title: emptyText(),
      description: emptyText(),
      tagsText: "",
      liveUrl: "",
      slideHtml: emptyText(),
      embedUrl: emptyText(),
      fileNames: emptyText(),
    });
  };

  const openEditShowcase = (p: ProjectItem, item: ShowcaseItem) => {
    setShowcaseLang(locale);
    const slideHtml = item.slideHtml ? { ...item.slideHtml } : emptyText();
    const embedUrl = item.embedUrl ? { ...item.embedUrl } : emptyText();
    setShowcaseDraft({
      id: item.id,
      categoryId: p.id,
      categoryTitle: pickText(p.title, locale),
      title: { ...item.title },
      description: { ...item.description },
      tagsText: item.tags.join(", "),
      liveUrl: item.liveUrl ?? "",
      slideHtml,
      embedUrl,
      fileNames: {
        uz: slideHtml.uz ? t.slideLoadedStatus : embedUrl.uz ? t.existingStaticSlide : "",
        ru: slideHtml.ru ? t.slideLoadedStatus : embedUrl.ru ? t.existingStaticSlide : "",
        en: slideHtml.en ? t.slideLoadedStatus : embedUrl.en ? t.existingStaticSlide : "",
      },
    });
  };

  const handleSlideFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !showcaseDraft) return;
    const text = await file.text();
    const lang = showcaseLang;
    setShowcaseDraft({
      ...showcaseDraft,
      slideHtml: { ...showcaseDraft.slideHtml, [lang]: text },
      embedUrl: { ...showcaseDraft.embedUrl, [lang]: "" },
      fileNames: { ...showcaseDraft.fileNames, [lang]: file.name },
    });
    e.target.value = "";
  };

  const clearSlideForLang = (lang: Locale) => {
    if (!showcaseDraft) return;
    setShowcaseDraft({
      ...showcaseDraft,
      slideHtml: { ...showcaseDraft.slideHtml, [lang]: "" },
      embedUrl: { ...showcaseDraft.embedUrl, [lang]: "" },
      fileNames: { ...showcaseDraft.fileNames, [lang]: "" },
    });
  };

  const handleSaveShowcase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!showcaseDraft) return;
    startTransition(async () => {
      const tags = showcaseDraft.tagsText
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await upsertShowcaseItemAction(showcaseDraft.categoryId, {
        id: showcaseDraft.id,
        title: showcaseDraft.title,
        description: showcaseDraft.description,
        tags,
        slideHtml: showcaseDraft.slideHtml,
        embedUrl: showcaseDraft.embedUrl,
        liveUrl: showcaseDraft.liveUrl,
      });
      if (res.ok && res.db) {
        onSaved(res.db, showcaseDraft.id ? t.showcaseUpdatedMsg : t.showcaseAddedMsg);
        setShowcaseDraft(null);
      } else {
        onError(res.error ?? dict.errors.saveFailed);
      }
    });
  };

  const handleDeleteShowcase = (categoryId: string, itemId: string, title: string) => {
    if (!confirm(`"${title}" ${t.confirmDeleteShowcase}`)) return;
    startTransition(async () => {
      const res = await deleteShowcaseItemAction(categoryId, itemId);
      if (res.ok && res.db) {
        onSaved(res.db, t.showcaseDeletedMsg);
      } else {
        onError(res.error ?? dict.errors.deleteFailed);
      }
    });
  };

  const currentLangHasSlide = showcaseDraft
    ? Boolean(
        showcaseDraft.slideHtml[showcaseLang].trim() ||
          showcaseDraft.embedUrl[showcaseLang].trim(),
      )
    : false;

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

      {/* Bo'lim kartasini qo'shish / tahrirlash formasi */}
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

            {/* Taxminiy narx oralig'i ($ + lokal valyutalar) */}
            <div className="sm:col-span-2 rounded-2xl border border-border/80 bg-background/40 p-4">
              <span className="mb-3 block text-xs font-semibold text-foreground/90">
                {t.pricingTitle}
              </span>
              <div className="grid gap-3 sm:grid-cols-3">
                <div>
                  <label htmlFor="pr-usd" className="mb-1 block text-[11px] font-medium text-muted">
                    {t.pricingUsd}
                  </label>
                  <input
                    id="pr-usd"
                    value={editing.pricing.usd}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        pricing: { ...editing.pricing, usd: e.target.value },
                      })
                    }
                    placeholder={t.pricingUsdPlaceholder}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="pr-uz" className="mb-1 block text-[11px] font-medium text-muted">
                    {t.pricingUz}
                  </label>
                  <input
                    id="pr-uz"
                    value={editing.pricing.uz ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        pricing: { ...editing.pricing, uz: e.target.value },
                      })
                    }
                    placeholder={t.pricingUzPlaceholder}
                    className={inputCls}
                  />
                </div>
                <div>
                  <label htmlFor="pr-ru" className="mb-1 block text-[11px] font-medium text-muted">
                    {t.pricingRu}
                  </label>
                  <input
                    id="pr-ru"
                    value={editing.pricing.ru ?? ""}
                    onChange={(e) =>
                      setEditing({
                        ...editing,
                        pricing: { ...editing.pricing, ru: e.target.value },
                      })
                    }
                    placeholder={t.pricingRuPlaceholder}
                    className={inputCls}
                  />
                </div>
              </div>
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

      {/* Slayd / Loyiha yuklash va tahrirlash formasi (har bir til uchun alohida slayd bilan) */}
      {showcaseDraft && (
        <form
          onSubmit={handleSaveShowcase}
          className="rounded-2xl border border-sky-500/40 bg-card p-5 shadow-lg sm:p-6 animate-fade-up"
        >
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h3 className="text-sm font-semibold">
              {showcaseDraft.id
                ? `"${pickText(showcaseDraft.title, locale)}" ${t.editShowcaseTitle}`
                : `"${showcaseDraft.categoryTitle}" ${t.addShowcaseTitle}`}
            </h3>
            <div className="flex items-center gap-2">
              <LangTabs
                value={showcaseLang}
                onChange={setShowcaseLang}
                filled={{
                  uz: Boolean(
                    showcaseDraft.title.uz.trim() ||
                      showcaseDraft.slideHtml.uz.trim() ||
                      showcaseDraft.embedUrl.uz.trim(),
                  ),
                  ru: Boolean(
                    showcaseDraft.title.ru.trim() ||
                      showcaseDraft.slideHtml.ru.trim() ||
                      showcaseDraft.embedUrl.ru.trim(),
                  ),
                  en: Boolean(
                    showcaseDraft.title.en.trim() ||
                      showcaseDraft.slideHtml.en.trim() ||
                      showcaseDraft.embedUrl.en.trim(),
                  ),
                }}
              />
              <button
                type="button"
                onClick={() => setShowcaseDraft(null)}
                aria-label={dict.actions.cancel}
                className="rounded-lg p-1 text-muted hover:bg-card-hover hover:text-foreground"
              >
                <X className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">
                {t.showcaseName} ({showcaseLang.toUpperCase()}) *
              </label>
              <input
                value={showcaseDraft.title[showcaseLang]}
                onChange={(e) =>
                  setShowcaseDraft({
                    ...showcaseDraft,
                    title: { ...showcaseDraft.title, [showcaseLang]: e.target.value },
                  })
                }
                placeholder={t.showcaseNamePlaceholder}
                className={inputCls}
              />
            </div>

            <div>
              <label className="mb-1.5 block text-xs font-medium text-muted">{t.showcaseUrl}</label>
              <input
                value={showcaseDraft.liveUrl}
                onChange={(e) => setShowcaseDraft({ ...showcaseDraft, liveUrl: e.target.value })}
                placeholder="https://..."
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-muted">
                {t.showcaseDesc} ({showcaseLang.toUpperCase()})
              </label>
              <textarea
                rows={2}
                value={showcaseDraft.description[showcaseLang]}
                onChange={(e) =>
                  setShowcaseDraft({
                    ...showcaseDraft,
                    description: {
                      ...showcaseDraft.description,
                      [showcaseLang]: e.target.value,
                    },
                  })
                }
                placeholder={t.showcaseDescPlaceholder}
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label className="mb-1.5 block text-xs font-medium text-muted">{t.showcaseTags}</label>
              <input
                value={showcaseDraft.tagsText}
                onChange={(e) => setShowcaseDraft({ ...showcaseDraft, tagsText: e.target.value })}
                placeholder={t.showcaseTagsPlaceholder}
                className={inputCls}
              />
            </div>

            {/* Tanlangan til uchun alohida HTML slayd yuklash */}
            <div className="sm:col-span-2 space-y-2 rounded-2xl border border-border/80 bg-background/40 p-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <label className="block text-xs font-medium text-muted">
                  {t.slideFileLabel} ({showcaseLang.toUpperCase()})
                </label>

                <div className="flex items-center gap-1">
                  {LOCALES.map((l) => {
                    const has = Boolean(
                      showcaseDraft.slideHtml[l.id].trim() ||
                        showcaseDraft.embedUrl[l.id].trim(),
                    );
                    return (
                      <button
                        key={l.id}
                        type="button"
                        onClick={() => setShowcaseLang(l.id)}
                        className={`rounded-md px-2 py-0.5 text-[10px] font-semibold transition-colors ${
                          has
                            ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                            : "bg-card text-muted/60"
                        } ${showcaseLang === l.id ? "ring-1 ring-sky-500" : ""}`}
                      >
                        {l.short} {has ? "✓" : "—"}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                <label className="inline-flex cursor-pointer items-center gap-2 rounded-xl border border-dashed border-border bg-background px-4 py-2.5 text-xs font-medium hover:border-sky-500">
                  <Upload className="size-4 text-sky-500" />
                  <span>
                    {showcaseDraft.fileNames[showcaseLang]
                      ? `${t.slideFileUploaded} ${showcaseDraft.fileNames[showcaseLang]}`
                      : `${t.slideFileChoose} (${showcaseLang.toUpperCase()})`}
                  </span>
                  <input
                    type="file"
                    accept=".html,.htm,text/html"
                    onChange={handleSlideFile}
                    className="hidden"
                  />
                </label>

                {currentLangHasSlide && (
                  <button
                    type="button"
                    onClick={() => clearSlideForLang(showcaseLang)}
                    className="inline-flex items-center gap-1.5 rounded-xl border border-red-500/30 bg-red-500/10 px-3 py-2 text-xs font-medium text-red-600 hover:bg-red-500/20 dark:text-red-400"
                  >
                    <Trash2 className="size-3.5" />
                    {t.slideClearBtn}
                  </button>
                )}
              </div>

              <textarea
                rows={4}
                value={showcaseDraft.slideHtml[showcaseLang]}
                onChange={(e) =>
                  setShowcaseDraft({
                    ...showcaseDraft,
                    slideHtml: {
                      ...showcaseDraft.slideHtml,
                      [showcaseLang]: e.target.value,
                    },
                    embedUrl: e.target.value.trim()
                      ? { ...showcaseDraft.embedUrl, [showcaseLang]: "" }
                      : showcaseDraft.embedUrl,
                  })
                }
                placeholder={
                  showcaseDraft.embedUrl[showcaseLang]
                    ? `${t.existingStaticSlide}: ${showcaseDraft.embedUrl[showcaseLang]}`
                    : showcaseDraft.id
                      ? t.slideHtmlPlaceholderEdit
                      : t.slideHtmlPlaceholderNew
                }
                className={`${inputCls} font-mono text-xs`}
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowcaseDraft(null)}
              className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-muted hover:text-foreground"
            >
              {dict.actions.cancel}
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-sky-600 px-4 py-2 text-xs font-semibold text-white hover:bg-sky-700 disabled:opacity-50"
            >
              {pending
                ? dict.actions.saving
                : showcaseDraft.id
                  ? t.updateBtn
                  : t.addToSectionBtn}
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
            const price = formatProjectPrice(p.pricing, locale);

            return (
              <div
                key={p.id}
                className={`relative flex flex-col overflow-hidden rounded-2xl border bg-card p-5 ${theme.border}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.bar}`} />

                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <h3 className="font-semibold">{displayTitle}</h3>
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

                {price && (
                  <div className="mt-2.5 flex flex-wrap items-baseline gap-x-2 text-xs">
                    <span className="font-semibold text-foreground">{price.usd}</span>
                    {price.local && (
                      <span className="text-[11px] text-muted">({price.local})</span>
                    )}
                  </div>
                )}

                {hasUrl && (
                  <div className="mt-2 text-[11px] text-muted">
                    <span className="inline-flex items-center gap-1 text-foreground/80">
                      <ArrowUpRight className="size-3" />
                      {t.linkPrefix} <span className="truncate max-w-[200px] text-muted">{p.projectUrl}</span>
                    </span>
                  </div>
                )}

                {/* Yuklangan loyihalar (Showcase) boshqaruvi */}
                <div className="mt-3 space-y-2 border-t border-border/60 pt-3 text-xs">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-muted">
                      {t.uploadedCount} {p.showcaseItems?.length ?? 0}
                    </span>
                    <button
                      type="button"
                      onClick={() => openAddShowcase(p)}
                      className="inline-flex items-center gap-1 rounded-lg bg-sky-600/10 px-2.5 py-1 text-[11px] font-semibold text-sky-600 hover:bg-sky-600/20"
                    >
                      <Plus className="size-3" />
                      {t.addShowcase}
                    </button>
                  </div>

                  {p.showcaseItems && p.showcaseItems.length > 0 && (
                    <ul className="space-y-1.5">
                      {p.showcaseItems.map((item) => {
                        const itemTitle = pickText(item.title, locale);
                        return (
                          <li
                            key={item.id}
                            className="flex items-center justify-between gap-2 rounded-lg border border-border/70 bg-background/60 px-2.5 py-1.5"
                          >
                            <div className="min-w-0 flex-1">
                              <span className="inline-flex max-w-full items-center gap-1.5 truncate font-medium">
                                <FileCode2 className="size-3.5 shrink-0 text-sky-500" />
                                <span className="truncate">{itemTitle}</span>
                              </span>
                              <div className="mt-0.5 flex gap-1">
                                {LOCALES.map((l) => (
                                  <span
                                    key={l.id}
                                    className={`rounded px-1 text-[9px] font-semibold ${
                                      hasSlideForLang(item, l.id)
                                        ? "bg-emerald-500/15 text-emerald-600 dark:text-emerald-400"
                                        : "text-muted/40"
                                    }`}
                                  >
                                    {l.short}
                                  </span>
                                ))}
                              </div>
                            </div>
                            <div className="flex shrink-0 items-center gap-1">
                              <button
                                type="button"
                                onClick={() => openEditShowcase(p, item)}
                                disabled={pending}
                                className="rounded p-1 text-muted hover:bg-card hover:text-foreground"
                                aria-label={dict.actions.edit}
                              >
                                <Pencil className="size-3" />
                              </button>
                              <button
                                type="button"
                                onClick={() => handleDeleteShowcase(p.id, item.id, itemTitle)}
                                disabled={pending}
                                className="rounded p-1 text-muted hover:bg-red-500/10 hover:text-red-500"
                                aria-label={dict.actions.delete}
                              >
                                <Trash2 className="size-3" />
                              </button>
                            </div>
                          </li>
                        );
                      })}
                    </ul>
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
