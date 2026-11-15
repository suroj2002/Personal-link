"use client";

import { useState, useTransition } from "react";
import { ExternalLink, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Database, SocialItem } from "@/lib/types";
import { findSocial, SOCIAL_CATALOG } from "@/data/catalog";
import { deleteSocialAction, upsertSocialAction } from "@/app/admin/actions";
import CatalogIconView from "../CatalogIconView";

interface SocialsManagerProps {
  items: SocialItem[];
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

interface Draft {
  id?: string;
  platform: string;
  url: string;
}

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";

export default function SocialsManager({ items, onSaved, onError }: SocialsManagerProps) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [pending, startTransition] = useTransition();

  const openNew = () => setEditing({ platform: SOCIAL_CATALOG[0].id, url: "" });

  const openEdit = (item: SocialItem) =>
    setEditing({ id: item.id, platform: item.platform, url: item.url });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const res = await upsertSocialAction(editing);
      if (res.ok && res.db) {
        onSaved(res.db, editing.id ? "Ijtimoiy tarmoq yangilandi" : "Ijtimoiy tarmoq qo'shildi");
        setEditing(null);
      } else {
        onError(res.error ?? "Saqlashda xato");
      }
    });
  };

  const handleDelete = (id: string, name: string) => {
    if (!confirm(`"${name}" tarmog'ini o'chirishni xohlaysizmi?`)) return;
    startTransition(async () => {
      const res = await deleteSocialAction(id);
      if (res.ok && res.db) {
        onSaved(res.db, "Ijtimoiy tarmoq o'chirildi");
      } else {
        onError(res.error ?? "O'chirishda xato");
      }
    });
  };

  const selectedEntry = editing ? findSocial(editing.platform) : undefined;

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Ijtimoiy tarmoqlar</h2>
          <p className="text-xs text-muted">
            Profil ostidagi dumaloq ikonkalar qatorida faqat shu yerdagi tarmoqlar ko&apos;rinadi.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background transition-all hover:opacity-90 active:scale-95"
        >
          <Plus className="size-4" aria-hidden="true" />
          Tarmoq qo&apos;shish
        </button>
      </div>

      {/* Katalogdan tanlash oynasi */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-6 animate-fade-up"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">
              {editing.id ? "Tarmoqni tahrirlash" : "Katalogdan ijtimoiy tarmoq qo'shish"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Yopish"
              className="rounded-lg p-1 text-muted hover:bg-card-hover hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-4">
            <span className="mb-2 block text-xs font-medium text-muted">Tarmoqni tanlang</span>
            <div className="grid grid-cols-2 gap-2 sm:grid-cols-5">
              {SOCIAL_CATALOG.map((cat) => {
                const active = editing.platform === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    onClick={() => setEditing({ ...editing, platform: cat.id })}
                    className={`flex items-center gap-2 rounded-xl border p-2.5 text-left text-xs font-medium transition-all ${
                      active
                        ? "border-foreground bg-background text-foreground shadow-sm"
                        : "border-border bg-background/50 text-muted hover:border-border-hover hover:text-foreground"
                    }`}
                  >
                    <span
                      className="flex size-7 shrink-0 items-center justify-center rounded-lg"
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

          <div className="mt-4">
            <label htmlFor="s-url" className="mb-1.5 block text-xs font-medium text-muted">
              {editing.platform === "email" ? "Email manzil *" : "Profil havolasi *"}
            </label>
            <input
              id="s-url"
              required
              value={editing.url}
              onChange={(e) => setEditing({ ...editing, url: e.target.value })}
              placeholder={selectedEntry?.placeholder ?? "https://..."}
              className={inputCls}
            />
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-xl border border-border px-4 py-2 text-xs font-medium text-muted hover:text-foreground"
            >
              Bekor qilish
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background hover:opacity-90 disabled:opacity-50"
            >
              {pending ? "Saqlanmoqda..." : "Saqlash"}
            </button>
          </div>
        </form>
      )}

      {/* Ro'yxat */}
      {items.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          Hozircha ijtimoiy tarmoqlar qo&apos;shilmagan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {items.map((item) => {
            const cat = findSocial(item.platform);
            if (!cat) return null;
            return (
              <div
                key={item.id}
                className="flex items-center gap-3 rounded-2xl border border-border bg-card p-3.5"
              >
                <span
                  className="flex size-10 shrink-0 items-center justify-center rounded-full border"
                  style={{
                    color: cat.color,
                    backgroundColor: `${cat.color}14`,
                    borderColor: `${cat.color}33`,
                  }}
                >
                  <CatalogIconView icon={cat.icon} className="size-[18px] text-xs" />
                </span>

                <div className="min-w-0 flex-1">
                  <div className="text-sm font-semibold">{cat.name}</div>
                  <a
                    href={item.url}
                    target={item.url.startsWith("mailto:") ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    className="inline-flex max-w-full items-center gap-1 text-xs text-muted hover:text-foreground"
                  >
                    <span className="truncate">{item.url}</span>
                    <ExternalLink className="size-3 shrink-0" />
                  </a>
                </div>

                <div className="flex shrink-0 items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(item)}
                    aria-label="Tahrirlash"
                    className="rounded-lg p-1.5 text-muted transition-colors hover:bg-background hover:text-foreground"
                  >
                    <Pencil className="size-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, cat.name)}
                    disabled={pending}
                    aria-label="O'chirish"
                    className="rounded-lg p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                  >
                    <Trash2 className="size-3.5" />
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
