"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Database, Profile } from "@/lib/types";
import { updateProfileAction } from "@/app/admin/actions";
import LangTabs from "./LangTabs";

interface ProfileFormProps {
  profile: Profile;
  locale: Locale;
  dict: Dictionary["admin"];
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";
const labelCls = "mb-1.5 block text-xs font-medium text-muted";

export default function ProfileForm({ profile, locale, dict, onSaved, onError }: ProfileFormProps) {
  const [form, setForm] = useState<Profile>(profile);
  const [techInput, setTechInput] = useState(profile.techStack.join(", "));
  const [editLang, setEditLang] = useState<Locale>(locale);
  const [pending, startTransition] = useTransition();
  const t = dict.profile;

  const filledStatus = {
    uz: Boolean(form.role.uz.trim() || form.bio.uz.trim()),
    ru: Boolean(form.role.ru.trim() || form.bio.ru.trim()),
    en: Boolean(form.role.en.trim() || form.bio.en.trim()),
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const techStack = techInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await updateProfileAction({ ...form, techStack });
      if (res.ok && res.db) {
        onSaved(res.db, t.savedMsg);
      } else {
        onError(res.error ?? dict.errors.generic);
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Ko'p tilli maydonlar uchun til tanlagich */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-border bg-card px-5 py-3.5">
        <span className="text-xs font-medium text-muted">{t.contentLangHint}</span>
        <LangTabs value={editLang} onChange={setEditLang} filled={filledStatus} />
      </div>

      {/* Asosiy ma'lumotlar */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">{t.personalInfo}</h2>
        <p className="mt-0.5 text-xs text-muted">{t.personalInfoDesc}</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-name" className={labelCls}>
              {t.name}
            </label>
            <input
              id="p-name"
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-role" className={labelCls}>
              {t.role} ({editLang.toUpperCase()})
            </label>
            <input
              id="p-role"
              value={form.role[editLang]}
              onChange={(e) =>
                setForm({ ...form, role: { ...form.role, [editLang]: e.target.value } })
              }
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="p-bio" className={labelCls}>
              {t.bio} ({editLang.toUpperCase()})
            </label>
            <textarea
              id="p-bio"
              rows={3}
              value={form.bio[editLang]}
              onChange={(e) =>
                setForm({ ...form, bio: { ...form.bio, [editLang]: e.target.value } })
              }
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-location" className={labelCls}>
              {t.location} ({editLang.toUpperCase()})
            </label>
            <input
              id="p-location"
              value={form.location[editLang]}
              onChange={(e) =>
                setForm({ ...form, location: { ...form.location, [editLang]: e.target.value } })
              }
              placeholder="Toshkent, O'zbekiston"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-avatar" className={labelCls}>
              {t.avatar}
            </label>
            <input
              id="p-avatar"
              value={form.avatar}
              onChange={(e) => setForm({ ...form, avatar: e.target.value })}
              placeholder="/avatar.svg"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-site" className={labelCls}>
              {t.siteUrl}
            </label>
            <input
              id="p-site"
              value={form.siteUrl}
              onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
              placeholder="https://suroj-dev.netlify.app"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-tech" className={labelCls}>
              {t.techStack}
            </label>
            <input
              id="p-tech"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder={t.techStackPlaceholder}
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Buyurtmalar statusi */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">{t.availabilityTitle}</h2>
            <p className="mt-0.5 text-xs text-muted">{t.availabilityDesc}</p>
          </div>

          <button
            type="button"
            role="switch"
            aria-checked={form.available}
            onClick={() => setForm({ ...form, available: !form.available })}
            className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors ${
              form.available
                ? "border-emerald-500/40 bg-emerald-500"
                : "border-border bg-background"
            }`}
          >
            <span
              className={`inline-block size-5 rounded-full bg-white shadow transition-transform ${
                form.available ? "translate-x-6" : "translate-x-1"
              }`}
            />
          </button>
        </div>

        <div className="mt-4">
          <label htmlFor="p-status" className={labelCls}>
            {t.statusText} ({editLang.toUpperCase()})
          </label>
          <input
            id="p-status"
            value={form.statusText[editLang]}
            onChange={(e) =>
              setForm({
                ...form,
                statusText: { ...form.statusText, [editLang]: e.target.value },
              })
            }
            disabled={!form.available}
            placeholder={t.statusPlaceholder}
            className={`${inputCls} disabled:opacity-50`}
          />
        </div>
      </div>

      {/* Asosiy kontakt tugma */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">{t.contactTitle}</h2>
        <p className="mt-0.5 text-xs text-muted">{t.contactDesc}</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-label" className={labelCls}>
              {t.contactLabel} ({editLang.toUpperCase()})
            </label>
            <input
              id="c-label"
              value={form.contact.label[editLang]}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact: {
                    ...form.contact,
                    label: { ...form.contact.label, [editLang]: e.target.value },
                  },
                })
              }
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="c-url" className={labelCls}>
              {t.contactUrl}
            </label>
            <input
              id="c-url"
              value={form.contact.url}
              onChange={(e) =>
                setForm({ ...form, contact: { ...form.contact, url: e.target.value } })
              }
              placeholder="https://t.me/surojg25"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="c-desc" className={labelCls}>
              {t.contactSubtext} ({editLang.toUpperCase()})
            </label>
            <input
              id="c-desc"
              value={form.contact.description[editLang]}
              onChange={(e) =>
                setForm({
                  ...form,
                  contact: {
                    ...form.contact,
                    description: { ...form.contact.description, [editLang]: e.target.value },
                  },
                })
              }
              className={inputCls}
            />
          </div>
        </div>
      </div>

      <div className="flex justify-end">
        <button
          type="submit"
          disabled={pending}
          className="inline-flex items-center gap-2 rounded-xl bg-foreground px-5 py-2.5 text-sm font-semibold text-background transition-all hover:opacity-90 active:scale-95 disabled:opacity-50"
        >
          <Save className="size-4" aria-hidden="true" />
          {pending ? dict.actions.saving : dict.actions.saveProfile}
        </button>
      </div>
    </form>
  );
}
