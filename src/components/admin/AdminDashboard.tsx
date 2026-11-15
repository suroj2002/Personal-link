"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  LogOut,
  Share2,
  User,
  AlertCircle,
} from "lucide-react";
import type { Database } from "@/lib/types";
import { logoutAction } from "@/app/admin/actions";
import ThemeToggle from "../ThemeToggle";
import ProfileForm from "./ProfileForm";
import ProjectsManager from "./ProjectsManager";
import MarketplacesManager from "./MarketplacesManager";
import SocialsManager from "./SocialsManager";

type Tab = "profile" | "projects" | "marketplaces" | "socials";

export default function AdminDashboard({ initialDb }: { initialDb: Database }) {
  const router = useRouter();
  const [db, setDb] = useState<Database>(initialDb);
  const [tab, setTab] = useState<Tab>("projects");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const notify = useCallback((type: "ok" | "err", text: string) => {
    setToast({ type, text });
    setTimeout(() => setToast(null), 3200);
  }, []);

  const handleSaved = useCallback(
    (nextDb: Database, msg: string) => {
      setDb(nextDb);
      notify("ok", msg);
      router.refresh();
    },
    [notify, router],
  );

  const handleError = useCallback(
    (msg: string) => {
      notify("err", msg);
    },
    [notify],
  );

  const tabs: { id: Tab; label: string; count?: number; icon: typeof User }[] = [
    { id: "projects", label: "Xizmatlar / Loyihalar", count: db.projects.length, icon: FolderKanban },
    { id: "marketplaces", label: "Birjalar", count: db.marketplaces.length, icon: Briefcase },
    { id: "socials", label: "Ijtimoiy tarmoqlar", count: db.socials.length, icon: Share2 },
    { id: "profile", label: "Profil", icon: User },
  ];

  return (
    <div className="min-h-dvh pb-16">
      {/* Yuqori panel */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <h1 className="text-base font-bold tracking-tight sm:text-lg">Admin Panel</h1>
            <p className="hidden text-xs text-muted sm:block">
              Barcha o&apos;zgarishlar darhol <code className="text-[11px]">database.json</code> ga saqlanadi
            </p>
          </div>

          <div className="flex items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium transition-colors hover:border-border-hover"
            >
              Saytni ko&apos;rish
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>

            <ThemeToggle />

            <form action={logoutAction}>
              <button
                type="submit"
                title="Chiqish"
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-muted transition-colors hover:border-red-500/40 hover:text-red-500"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">Chiqish</span>
              </button>
            </form>
          </div>
        </div>

        {/* Bo'limlar (4 ta tab) */}
        <nav aria-label="Admin bo'limlari" className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto pb-2.5">
            {tabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all ${
                    active
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted hover:bg-card hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span>{t.label}</span>
                  {t.count !== undefined && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        active ? "bg-background/20 text-background" : "bg-card text-muted"
                      }`}
                    >
                      {t.count}
                    </span>
                  )}
                </button>
              );
            })}
          </div>
        </nav>
      </header>

      {/* Asosiy kontent */}
      <main className="mx-auto max-w-4xl px-4 pt-6 sm:px-6">
        {tab === "profile" && (
          <ProfileForm profile={db.profile} onSaved={handleSaved} onError={handleError} />
        )}
        {tab === "projects" && (
          <ProjectsManager projects={db.projects} onSaved={handleSaved} onError={handleError} />
        )}
        {tab === "marketplaces" && (
          <MarketplacesManager items={db.marketplaces} onSaved={handleSaved} onError={handleError} />
        )}
        {tab === "socials" && (
          <SocialsManager items={db.socials} onSaved={handleSaved} onError={handleError} />
        )}
      </main>

      {/* Bildirishnoma (Toast) */}
      {toast && (
        <div
          role="status"
          className={`fixed right-4 bottom-4 z-50 flex items-center gap-2 rounded-2xl border px-4 py-3 text-xs font-semibold shadow-xl animate-fade-up ${
            toast.type === "ok"
              ? "border-emerald-500/30 bg-card text-emerald-600 dark:text-emerald-400"
              : "border-red-500/30 bg-card text-red-600 dark:text-red-400"
          }`}
        >
          {toast.type === "ok" ? (
            <CheckCircle2 className="size-4 shrink-0" />
          ) : (
            <AlertCircle className="size-4 shrink-0" />
          )}
          {toast.text}
        </div>
      )}
    </div>
  );
}
