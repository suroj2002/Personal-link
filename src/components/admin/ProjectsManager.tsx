"use client";

import { useState, useTransition } from "react";
import { ArrowUpRight, Check, Pencil, Plus, Trash2, X } from "lucide-react";
import type { Database, ProjectItem, ThemeId } from "@/lib/types";
import { getTheme, THEME_IDS, THEMES } from "@/lib/themes";
import { deleteProjectAction, upsertProjectAction } from "@/app/admin/actions";

interface ProjectsManagerProps {
  projects: ProjectItem[];
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

interface Draft {
  id?: string;
  title: string;
  description: string;
  tagsText: string;
  theme: ThemeId;
  projectUrl: string;
}

const EMPTY_DRAFT: Draft = {
  title: "",
  description: "",
  tagsText: "",
  theme: "blue",
  projectUrl: "",
};

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";

export default function ProjectsManager({ projects, onSaved, onError }: ProjectsManagerProps) {
  const [editing, setEditing] = useState<Draft | null>(null);
  const [pending, startTransition] = useTransition();

  const openNew = () => setEditing({ ...EMPTY_DRAFT });

  const openEdit = (p: ProjectItem) =>
    setEditing({
      id: p.id,
      title: p.title,
      description: p.description,
      tagsText: p.tags.join(", "),
      theme: p.theme,
      projectUrl: p.projectUrl,
    });

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    startTransition(async () => {
      const tags = editing.tagsText
        .split(",")
        .map((t) => t.trim())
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
        onSaved(res.db, editing.id ? "Karta yangilandi" : "Yangi xizmat/loyiha qo'shildi");
        setEditing(null);
      } else {
        onError(res.error ?? "Saqlashda xato");
      }
    });
  };

  const handleDelete = (id: string, title: string) => {
    if (!confirm(`"${title}" kartasini o'chirishni xohlaysizmi?`)) return;
    startTransition(async () => {
      const res = await deleteProjectAction(id);
      if (res.ok && res.db) {
        onSaved(res.db, "Karta o'chirildi");
      } else {
        onError(res.error ?? "O'chirishda xato");
      }
    });
  };

  return (
    <div className="space-y-6">
      {/* Sarlavha va qo'shish tugmasi */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-semibold">Xizmatlar va Loyihalar</h2>
          <p className="text-xs text-muted">
            Har bir karta o&apos;z rang mavzusiga ega. Havola kiritilsagina &quot;Loyihani ko&apos;rish&quot; tugmasi chiqadi.
          </p>
        </div>

        <button
          type="button"
          onClick={openNew}
          className="inline-flex items-center gap-2 rounded-xl bg-foreground px-4 py-2 text-xs font-semibold text-background transition-all hover:opacity-90 active:scale-95"
        >
          <Plus className="size-4" aria-hidden="true" />
          Yangi qo&apos;shish
        </button>
      </div>

      {/* Qo'shish / tahrirlash formasi */}
      {editing && (
        <form
          onSubmit={handleSave}
          className="rounded-2xl border border-border bg-card p-5 shadow-lg sm:p-6 animate-fade-up"
        >
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-semibold">
              {editing.id ? "Kartani tahrirlash" : "Yangi xizmat yoki loyiha"}
            </h3>
            <button
              type="button"
              onClick={() => setEditing(null)}
              aria-label="Bekor qilish"
              className="rounded-lg p-1 text-muted hover:bg-card-hover hover:text-foreground"
            >
              <X className="size-4" />
            </button>
          </div>

          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label htmlFor="pr-title" className="mb-1.5 block text-xs font-medium text-muted">
                Sarlavha *
              </label>
              <input
                id="pr-title"
                required
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                placeholder="Masalan: Telegram botlar"
                className={inputCls}
              />
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="pr-desc" className="mb-1.5 block text-xs font-medium text-muted">
                Tavsif (nimalardan foydalanishingiz va natija haqida)
              </label>
              <textarea
                id="pr-desc"
                rows={3}
                value={editing.description}
                onChange={(e) => setEditing({ ...editing, description: e.target.value })}
                placeholder="Python (aiogram) va PostgreSQL yordamida..."
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="pr-tags" className="mb-1.5 block text-xs font-medium text-muted">
                Texnologiyalar (vergul bilan)
              </label>
              <input
                id="pr-tags"
                value={editing.tagsText}
                onChange={(e) => setEditing({ ...editing, tagsText: e.target.value })}
                placeholder="Python, n8n, Docker"
                className={inputCls}
              />
            </div>

            <div>
              <label htmlFor="pr-url" className="mb-1.5 block text-xs font-medium text-muted">
                Loyiha havolasi (ixtiyoriy — &quot;Ko&apos;rish&quot; linki)
              </label>
              <input
                id="pr-url"
                value={editing.projectUrl}
                onChange={(e) => setEditing({ ...editing, projectUrl: e.target.value })}
                placeholder="Bo'sh qoldirilsa link chiqmaydi"
                className={inputCls}
              />
            </div>

            {/* Rang mavzusi palitrasi */}
            <div className="sm:col-span-2">
              <span className="mb-2 block text-xs font-medium text-muted">Karta rang mavzusi</span>
              <div className="flex flex-wrap gap-2">
                {THEME_IDS.map((id) => {
                  const t = THEMES[id];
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
                      <span className={`flex size-4 items-center justify-center rounded-full ${t.swatch}`}>
                        {active && <Check className="size-2.5 text-white" strokeWidth={3} />}
                      </span>
                      {t.label}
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

      {/* Mavjud kartalar ro'yxati */}
      {projects.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-border p-8 text-center text-sm text-muted">
          Hozircha hech qanday xizmat yoki loyiha qo&apos;shilmagan.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          {projects.map((p) => {
            const theme = getTheme(p.theme);
            const hasUrl = Boolean(p.projectUrl?.trim());
            return (
              <div
                key={p.id}
                className={`relative flex flex-col overflow-hidden rounded-2xl border bg-card p-5 ${theme.border}`}
              >
                <div className={`absolute inset-x-0 top-0 h-[3px] bg-gradient-to-r ${theme.bar}`} />

                <div className="flex items-start justify-between gap-2">
                  <h3 className="font-semibold">{p.title}</h3>
                  <div className="flex shrink-0 items-center gap-1">
                    <button
                      type="button"
                      onClick={() => openEdit(p)}
                      aria-label="Tahrirlash"
                      className="rounded-lg p-1.5 text-muted transition-colors hover:bg-background hover:text-foreground"
                    >
                      <Pencil className="size-3.5" />
                    </button>
                    <button
                      type="button"
                      onClick={() => handleDelete(p.id, p.title)}
                      disabled={pending}
                      aria-label="O'chirish"
                      className="rounded-lg p-1.5 text-muted transition-colors hover:bg-red-500/10 hover:text-red-500"
                    >
                      <Trash2 className="size-3.5" />
                    </button>
                  </div>
                </div>

                <p className="mt-1.5 flex-1 text-xs leading-relaxed text-muted">{p.description}</p>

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
                      Link: <span className="truncate max-w-[200px] text-muted">{p.projectUrl}</span>
                    </span>
                  ) : (
                    <span className="text-muted/70">Ko&apos;rish linki yo&apos;q (saytda tugma chiqmaydi)</span>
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
