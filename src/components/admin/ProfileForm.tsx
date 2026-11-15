"use client";

import { useState, useTransition } from "react";
import { Save } from "lucide-react";
import type { Database, Profile } from "@/lib/types";
import { updateProfileAction } from "@/app/admin/actions";

interface ProfileFormProps {
  profile: Profile;
  onSaved: (db: Database, msg: string) => void;
  onError: (msg: string) => void;
}

const inputCls =
  "w-full rounded-xl border border-border bg-background px-3.5 py-2.5 text-sm outline-none transition-colors focus:border-sky-500";
const labelCls = "mb-1.5 block text-xs font-medium text-muted";

export default function ProfileForm({ profile, onSaved, onError }: ProfileFormProps) {
  const [form, setForm] = useState<Profile>(profile);
  const [techInput, setTechInput] = useState(profile.techStack.join(", "));
  const [pending, startTransition] = useTransition();

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    startTransition(async () => {
      const techStack = techInput
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      const res = await updateProfileAction({ ...form, techStack });
      if (res.ok && res.db) {
        onSaved(res.db, "Profil sozlamalari saqlandi");
      } else {
        onError(res.error ?? "Xato yuz berdi");
      }
    });
  };

  return (
    <form onSubmit={submit} className="space-y-6">
      {/* Asosiy ma'lumotlar */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">Shaxsiy ma&apos;lumotlar</h2>
        <p className="mt-0.5 text-xs text-muted">Sahifa sarlavhasi, bio va SEO uchun ishlatiladi.</p>

        <div className="mt-5 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="p-name" className={labelCls}>
              Ism va familiya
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
              Mutaxassislik
            </label>
            <input
              id="p-role"
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="p-bio" className={labelCls}>
              Qisqa bio
            </label>
            <textarea
              id="p-bio"
              rows={3}
              value={form.bio}
              onChange={(e) => setForm({ ...form, bio: e.target.value })}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-location" className={labelCls}>
              Joylashuv
            </label>
            <input
              id="p-location"
              value={form.location}
              onChange={(e) => setForm({ ...form, location: e.target.value })}
              placeholder="Toshkent, O'zbekiston"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-avatar" className={labelCls}>
              Avatar manzili (URL yoki /avatar.svg)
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
              Sayt domeni (SEO &amp; QR-kod)
            </label>
            <input
              id="p-site"
              value={form.siteUrl}
              onChange={(e) => setForm({ ...form, siteUrl: e.target.value })}
              placeholder="https://suroj.dev"
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="p-tech" className={labelCls}>
              Texnologiyalar (vergul bilan ajrating)
            </label>
            <input
              id="p-tech"
              value={techInput}
              onChange={(e) => setTechInput(e.target.value)}
              placeholder="Python, n8n, Next.js, Docker"
              className={inputCls}
            />
          </div>
        </div>
      </div>

      {/* Buyurtmalar statusi */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div>
            <h2 className="text-base font-semibold">Ishga tayyorlik statusi</h2>
            <p className="mt-0.5 text-xs text-muted">Avatar ostidagi yashil miltillovchi indikator.</p>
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
            Status matni
          </label>
          <input
            id="p-status"
            value={form.statusText}
            onChange={(e) => setForm({ ...form, statusText: e.target.value })}
            disabled={!form.available}
            placeholder="Buyurtmalar uchun ochiq"
            className={`${inputCls} disabled:opacity-50`}
          />
        </div>
      </div>

      {/* Asosiy kontakt tugma */}
      <div className="rounded-2xl border border-border bg-card p-5 sm:p-6">
        <h2 className="text-base font-semibold">Asosiy aksent tugma (Telegram)</h2>
        <p className="mt-0.5 text-xs text-muted">Havola bo&apos;sh qoldirilsa tugma yashiriladi.</p>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="c-label" className={labelCls}>
              Sarlavha
            </label>
            <input
              id="c-label"
              value={form.contact.label}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, label: e.target.value } })}
              className={inputCls}
            />
          </div>

          <div>
            <label htmlFor="c-url" className={labelCls}>
              Havola
            </label>
            <input
              id="c-url"
              value={form.contact.url}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, url: e.target.value } })}
              placeholder="https://t.me/suroj2002"
              className={inputCls}
            />
          </div>

          <div className="sm:col-span-2">
            <label htmlFor="c-desc" className={labelCls}>
              Qisqa izoh
            </label>
            <input
              id="c-desc"
              value={form.contact.description}
              onChange={(e) => setForm({ ...form, contact: { ...form.contact, description: e.target.value } })}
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
          {pending ? "Saqlanmoqda..." : "Profilni saqlash"}
        </button>
      </div>
    </form>
  );
}
