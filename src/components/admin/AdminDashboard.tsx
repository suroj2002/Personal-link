"use client";

import { useCallback, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertCircle,
  Briefcase,
  CheckCircle2,
  ExternalLink,
  FolderKanban,
  Inbox,
  LogOut,
  Share2,
  User,
} from "lucide-react";
import { getDict, type Locale } from "@/lib/i18n";
import type { Database } from "@/lib/types";
import { logoutAction } from "@/app/admin/actions";
import { LocaleProvider, useLocaleContext } from "../LocaleContext";
import LanguageToggle from "../LanguageToggle";
import ThemeToggle from "../ThemeToggle";
import ProfileForm from "./ProfileForm";
import ProjectsManager from "./ProjectsManager";
import MarketplacesManager from "./MarketplacesManager";
import SocialsManager from "./SocialsManager";
import InquiriesManager from "./InquiriesManager";

type Tab = "profile" | "projects" | "marketplaces" | "socials" | "inquiries";

export default function AdminDashboard({
  initialDb,
  locale,
}: {
  initialDb: Database;
  locale: Locale;
}) {
  return (
    <LocaleProvider initialLocale={locale}>
      <AdminDashboardContent initialDb={initialDb} fallbackLocale={locale} />
    </LocaleProvider>
  );
}

function AdminDashboardContent({
  initialDb,
  fallbackLocale,
}: {
  initialDb: Database;
  fallbackLocale: Locale;
}) {
  const router = useRouter();
  const locale = useLocaleContext()?.locale ?? fallbackLocale;
  const [db, setDb] = useState<Database>(initialDb);
  const [tab, setTab] = useState<Tab>("projects");
  const [toast, setToast] = useState<{ type: "ok" | "err"; text: string } | null>(null);

  const dict = getDict(locale);
  const t = dict.admin;
  const inquiries = db.inquiries ?? [];
  const unreadCount = inquiries.filter((item) => !item.read).length;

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

  const tabs: { id: Tab; label: string; count?: number; highlight?: boolean; icon: typeof User }[] = [
    { id: "projects", label: t.tabs.projects, count: db.projects.length, icon: FolderKanban },
    {
      id: "inquiries",
      label: t.tabs.inquiries,
      count: unreadCount > 0 ? unreadCount : inquiries.length,
      highlight: unreadCount > 0,
      icon: Inbox,
    },
    { id: "marketplaces", label: t.tabs.marketplaces, count: db.marketplaces.length, icon: Briefcase },
    { id: "socials", label: t.tabs.socials, count: db.socials.length, icon: Share2 },
    { id: "profile", label: t.tabs.profile, icon: User },
  ];

  return (
    <div className="min-h-dvh pb-16">
      {/* Yuqori panel */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/80 backdrop-blur-md">
        <div className="mx-auto flex max-w-4xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6">
          <div>
            <h1 className="text-base font-bold tracking-tight sm:text-lg">{t.panelTitle}</h1>
            <p className="hidden text-xs text-muted sm:block">{t.panelSubtitle}</p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <LanguageToggle locale={locale} />

            <Link
              href="/"
              target="_blank"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium transition-colors hover:border-border-hover"
            >
              <span className="hidden sm:inline">{t.viewSite}</span>
              <ExternalLink className="size-3.5" aria-hidden="true" />
            </Link>

            <ThemeToggle
              lightLabel={dict.common.lightMode}
              darkLabel={dict.common.darkMode}
              switchToLight={dict.common.switchToLight}
              switchToDark={dict.common.switchToDark}
            />

            <form action={logoutAction}>
              <button
                type="submit"
                title={t.logout}
                className="inline-flex h-10 items-center gap-1.5 rounded-full border border-border bg-card px-3.5 text-xs font-medium text-muted transition-colors hover:border-red-500/40 hover:text-red-500"
              >
                <LogOut className="size-3.5" aria-hidden="true" />
                <span className="hidden sm:inline">{t.logout}</span>
              </button>
            </form>
          </div>
        </div>

        {/* Bo'limlar */}
        <nav aria-label={t.panelTitle} className="mx-auto max-w-4xl px-4 sm:px-6">
          <div className="flex gap-1 overflow-x-auto pb-2.5">
            {tabs.map((item) => {
              const Icon = item.icon;
              const active = tab === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setTab(item.id)}
                  className={`inline-flex shrink-0 items-center gap-2 rounded-xl px-3.5 py-2 text-xs font-medium transition-all ${
                    active
                      ? "bg-foreground text-background shadow-sm"
                      : "text-muted hover:bg-card hover:text-foreground"
                  }`}
                >
                  <Icon className="size-3.5" aria-hidden="true" />
                  <span>{item.label}</span>
                  {item.count !== undefined && (
                    <span
                      className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                        item.highlight && !active
                          ? "bg-sky-500 text-white"
                          : active
                            ? "bg-background/20 text-background"
                            : "bg-card text-muted"
                      }`}
                    >
                      {item.count}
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
          <ProfileForm
            profile={db.profile}
            locale={locale}
            dict={t}
            onSaved={handleSaved}
            onError={handleError}
          />
        )}
        {tab === "projects" && (
          <ProjectsManager
            projects={db.projects}
            locale={locale}
            dict={t}
            onSaved={handleSaved}
            onError={handleError}
          />
        )}
        {tab === "inquiries" && (
          <InquiriesManager
            items={inquiries}
            dict={t}
            onSaved={handleSaved}
            onError={handleError}
          />
        )}
        {tab === "marketplaces" && (
          <MarketplacesManager
            items={db.marketplaces}
            locale={locale}
            dict={t}
            onSaved={handleSaved}
            onError={handleError}
          />
        )}
        {tab === "socials" && (
          <SocialsManager
            items={db.socials}
            dict={t}
            onSaved={handleSaved}
            onError={handleError}
          />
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
