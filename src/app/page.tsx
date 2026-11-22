import Link from "next/link";
import { Settings } from "lucide-react";
import { readDb } from "@/lib/db";
import { getDict, pickText } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale";
import ProfileHeader from "@/components/ProfileHeader";
import { ContactHighlightCard, MarketplaceCard } from "@/components/LinkCard";
import ProjectCard from "@/components/ProjectCard";
import ShareButton from "@/components/ShareButton";
import ThemeToggle from "@/components/ThemeToggle";
import LanguageToggle from "@/components/LanguageToggle";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

/**
 * Bosh sahifa — Server Component.
 * Barcha ma'lumotlar src/data/database.json dan o'qiladi va tanlangan tilda (UZ / RU / EN) chiqadi.
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const [db, locale] = await Promise.all([readDb(), getServerLocale(params?.lang)]);
  const { profile, socials, marketplaces, projects } = db;
  const dict = getDict(locale);
  const role = pickText(profile.role, locale);
  const hasLinks = Boolean(profile.contact.url.trim()) || marketplaces.length > 0;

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

        {/* ---------- O'ng ustun: Havolalar, birjalar va Xizmatlar/Loyihalar ---------- */}
        <div className="mt-10 lg:mt-0">
          {hasLinks && (
            <section aria-label={dict.home.linksNav} className="flex flex-col gap-3">
              <ContactHighlightCard contact={profile.contact} locale={locale} />
              {marketplaces.map((item, i) => (
                <MarketplaceCard key={item.id} item={item} locale={locale} index={i + 1} />
              ))}
            </section>
          )}

          {projects.length > 0 && (
            <section aria-labelledby="projects-title" className={hasLinks ? "mt-12" : ""}>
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

          <footer className="mt-16 flex flex-wrap items-center justify-between gap-4 text-xs text-muted">
            <span>
              © {new Date().getFullYear()} {profile.name}. {dict.home.rightsReserved}
            </span>
            <Link
              href="/admin"
              className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-muted/70 transition-colors hover:bg-card hover:text-foreground"
            >
              <Settings className="size-3.5" aria-hidden="true" />
              {dict.home.adminLink}
            </Link>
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
