"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import { pickText, type Dictionary, type Locale, type LocalizedText } from "@/lib/i18n";
import type { Database, MarketplaceItem } from "@/lib/types";
import { findMarketplace, MARKETPLACE_CATALOG } from "@/data/catalog";
import { deleteMarketplaceAction, upsertMarketplaceAction } from "@/app/admin/actions";
import CatalogIconView from "../CatalogIconView";
import LangTabs from "./LangTabs";

interface MarketplacesManagerProps {
  items: MarketplaceItem[];
  locale: Locale;
  dict: Dictionary["admin"];
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

interface Draft {
  id?: string;
  platform: string;
  description: LocalizedText;
  url: string;
}

const emptyText = (): LocalizedText => ({ uz: "", ru: "", en: "" });

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";

export default function MarketplacesManager({
  items,
  locale,
  dict,
  onSaved,
  onError,
}: MarketplacesManagerProps) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [editLang, setEditLang] = useState<Locale>(locale);
  const [pending, startTransition] = useTransition();
  const t = dict.marketplaces;

  const openNew = () => {
    const first = MARKETPLACE_CATALOG[0];
    setEditLang(locale);
    setEditing({
      platform: first.id,
      description: first.defaultDescription ? { ...first.defaultDescription } : emptyText(),
      url: "",
    });
  };

  const openEdit = (item: MarketplaceItem) => {
    setEditLang(locale);
    setEditing({
      id: item.id,
      platform: item.platform,
      description: { ...item.description },
      url: item.url,
    });
  };

  const selectPlatform = (platformId: string) => {
    if (!editing) return;
    const prevEntry = findMarketplace(editing.platform);
    const nextEntry = findMarketplace(platformId);
    const isEmpty = !editing.description.uz.trim() && !editing.description.ru.trim() && !editing.description.en.trim();
    const matchesPrev =
      prevEntry?.defaultDescription &&
      editing.description.uz === prevEntry.defaultDescription.uz;

    setEditing({
      ...editing,
      platform: platformId,
      description:
        (isEmpty || matchesPrev) && nextEntry?.defaultDescription
          ? { ...nextEntry.defaultDescription }
          : editing.description,
    });
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await upsertMarketplaceAction(editing);
      if (res.ok && res.db) {
        onSaved(res.db, editing.id ? t.updatedMsg : t.savedMsg);
        setEditing(null);
      } else {
        onError(res.error ?? dict.errors.saveFailed);
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`"${name}" ${t.confirmDelete}`)) return;
    startTransition(async () => {
      const res = await deleteMarketplaceAction(id);
      if (res.ok && res.db) {
        onSaved(res.db, t.deletedMsg);
      } else {
        onError(res.error ?? dict.errors.deleteFailed);
      }
    });
  };

  const selectedEntry = editing ? findMarketplace(editing.platform) : undefined;

  return (
    <div className="space-y-6">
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
          {dict.actions.addMarketplace}
        </button>
      </div>

      {/* Katalogdan tanlash oynasi */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-6 animate-fade-up"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">{editing.id ? t.formEdit : t.formNew}</h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label={dict.actions.cancel}
              className="rounded-lg p-1 text-muted hover:bg-card-hover hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          {/* Tayyor katalog */}
          <div className="mt-4">
            <span className="mb-2 block text-xs font-medium text-muted">{t.choosePlatform}</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {MARKETPLACE_CATALOG.map((cat) => {
                const active = editing.platform === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => selectPlatform(cat.id)}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-medium transition-all ${
                      active
                        ? "border-foreground bg-background text-foreground shadow-sm"
                        : "border-border bg-background/50 text-muted hover:border-border-hover hover:text-foreground"
                    }`}
                  >
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg text-[11px] font-bold"
                      style={{ color: cat.color, backgroundColor: `${cat.color}18` }}
                    >
                      <CatalogIconView icon={cat.icon} className="size-4 text-[11px]" />
                    </span>
                    <span className="truncate">{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="mt-4 space-y-4">
            <div>
              <label htmlFor="m-url" className="mb-1.5 block text-xs font-medium text-muted">
                {t.fieldUrl}
              </label>
              <input
                id="m-url"
                required
                value={editing.url}
                onChange={(e) => setEditing({ ...editing, url: e.target.value })}
                placeholder={selectedEntry?.placeholder ?? "https://..."}
                className={inputCls}
              />
            </div>

            <div>
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <label htmlFor="m-desc" className="text-xs font-medium text-muted">
                  {t.fieldDesc} ({editLang.toUpperCase()})
                </label>
                <LangTabs
                  value={editLang}
                  onChange={setEditLang}
                  filled={{
                    uz: Boolean(editing.description.uz.trim()),
                    ru: Boolean(editing.description.ru.trim()),
                    en: Boolean(editing.description.en.trim()),
                  }}
                />
              </div>
              <input
                id="m-desc"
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

      {/* Ro'yxat */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          {t.empty}
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const cat = findMarketplace(item.platform);
            if (!cat) return null;
            const desc = pickText(item.description, locale);
            return (
              <div
                key={item.id}
                className="flex items-center gap-4 rounded-2xl border border-border bg-card p-4"
              >
                <span
                  className="flex size-11 shrink-0 items-center justify-center rounded-xl border font-bold"
                  style={{
                    color: cat.color,
                    backgroundColor: `${cat.color}14`,
                    borderColor: `${cat.color}33`,
                  }}
                >
                  <CatalogIconView icon={cat.icon} className="size-5 text-sm" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="font-semibold text-sm">{cat.name}</div>
                  {desc && <p className="truncate text-xs text-muted">{desc}</p>}
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-sky-500 hover:underline"
                  >
                    <span className="truncate max-w-[260px]">{item.url}</span>
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label={dict.actions.edit}
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-background hover:text-foreground"
                  >
                    <Pencil className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, cat.name)}
                    disabled={pending}
                    aria-label={dict.actions.delete}
                    className="rounded-lg p-2 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
