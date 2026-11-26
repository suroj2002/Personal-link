"use client";

import { useEffect } from "react";
import { getDict, pickText, type Locale } from "@/lib/i18n";
import type { Database } from "@/lib/types";
import { LocaleProvider, useLocaleContext } from "./LocaleContext";
import ProfileHeader from "./ProfileHeader";
import { ContactHighlightCard, MarketplaceCard } from "./LinkCard";
import InquiryCard from "./InquiryCard";
import ProjectCard from "./ProjectCard";
import ShareButton from "./ShareButton";
import ThemeToggle from "./ThemeToggle";
import LanguageToggle from "./LanguageToggle";

export default function HomeClient({
  db,
  initialLocale,
}: {
  db: Database;
  initialLocale: Locale;
}) {
  return (
    <LocaleProvider initialLocale={initialLocale}>
      <HomeContent db={db} fallbackLocale={initialLocale} />
    </LocaleProvider>
  );
}

function HomeContent({ db, fallbackLocale }: { db: Database; fallbackLocale: Locale }) {
  const locale = useLocaleContext()?.locale ?? fallbackLocale;
  const { profile, socials, marketplaces, projects } = db;
  const dict = getDict(locale);
  const role = pickText(profile.role, locale);
  const serviceNames = projects.map((p) => pickText(p.title, locale)).filter(Boolean);

  useEffect(() => {
    document.title = role ? `${profile.name} — ${role}` : profile.name;
  }, [profile.name, role]);

  return (
    <>
      {/* Yuqori o'ng burchakdagi boshqaruv tugmalari */}
      <div className="fixed top-4 right-4 z-40 flex items-center gap-2">
        <LanguageToggle locale={locale} />
        <ShareButton
          siteUrl={profile.siteUrl}
          name={profile.name}
          role={role}
          labels={dict.common}
        />
        <ThemeToggle
          lightLabel={dict.common.lightMode}
          darkLabel={dict.common.darkMode}
          switchToLight={dict.common.switchToLight}
          switchToDark={dict.common.switchToDark}
        />
      </div>

      <main className="mx-auto w-full max-w-[680px] px-4 pt-20 pb-12 lg:grid lg:max-w-6xl lg:grid-cols-[360px_1fr] lg:gap-12 lg:px-8 lg:pt-24">
        {/* ---------- Chap ustun: Profil ---------- */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <ProfileHeader profile={profile} socials={socials} locale={locale} />

          {/* Texnologiyalar (desktop) */}
          {profile.techStack.length > 0 && (
            <section className="mt-8 hidden lg:block animate-fade-up" aria-label={dict.home.techStack}>
              <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">
                {dict.home.techStack}
              </h2>
              <TechList items={profile.techStack} />
            </section>
          )}
        </aside>

        {/* ---------- O'ng ustun: Havolalar, so'rov formasi, birjalar va Xizmatlar/Loyihalar ---------- */}
        <div className="mt-10 lg:mt-0">
          <section aria-label={dict.home.linksNav} className="flex flex-col gap-3">
            <ContactHighlightCard contact={profile.contact} locale={locale} />
            <InquiryCard
              services={serviceNames}
              locale={locale}
              labels={dict.inquiry}
              closeLabel={dict.common.close}
            />
            {marketplaces.map((item, i) => (
              <MarketplaceCard key={item.id} item={item} locale={locale} index={i + 1} />
            ))}
          </section>

          {projects.length > 0 && (
            <section aria-labelledby="projects-title" className="mt-12">
              <h2
                id="projects-title"
                className="mb-4 text-xs font-semibold tracking-wider text-muted uppercase"
              >
                {dict.home.servicesAndProjects}
              </h2>
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                {projects.map((project) => (
                  <ProjectCard key={project.id} project={project} locale={locale} />
                ))}
              </div>
            </section>
          )}

          {/* Mobil uchun texnologiyalar (desktopda chap ustunda) */}
          {profile.techStack.length > 0 && (
            <section className="mt-12 lg:hidden" aria-label={dict.home.techStack}>
              <h2 className="mb-3 text-xs font-semibold tracking-wider text-muted uppercase">
                {dict.home.techStack}
              </h2>
              <TechList items={profile.techStack} />
            </section>
          )}

          <footer className="mt-16 text-center text-xs text-muted lg:text-left">
            © {new Date().getFullYear()} {profile.name}. {dict.home.rightsReserved}
          </footer>
        </div>
      </main>
    </>
  );
}

/** Texnologiya chiplari ro'yxati */
function TechList({ items }: { items: string[] }) {
  return (
    <ul className="flex flex-wrap gap-2">
      {items.map((tech) => (
        <li
          key={tech}
          className="rounded-full border border-border bg-card px-3 py-1 text-xs font-medium text-foreground/80"
        >
          {tech}
        </li>
      ))}
    </ul>
  );
}
