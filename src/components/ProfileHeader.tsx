import Image from "next/image";
import { MapPin } from "lucide-react";
import { getDict, pickText, type Locale } from "@/lib/i18n";
import type { Profile, SocialItem } from "@/lib/types";
import { findSocial } from "@/data/catalog";
import CatalogIconView from "./CatalogIconView";

interface ProfileHeaderProps {
  profile: Profile;
  socials: SocialItem[];
  locale: Locale;
}

/**
 * Profil qismi: avatar, status indikatori, ism, kasb, bio, joylashuv va
 * admin paneldan qo'shilgan ijtimoiy tarmoqlar qatori.
 */
export default function ProfileHeader({ profile, socials, locale }: ProfileHeaderProps) {
  const dict = getDict(locale);
  const avatarSrc = profile.avatar || "/avatar.svg";
  const role = pickText(profile.role, locale);
  const bio = pickText(profile.bio, locale);
  const location = pickText(profile.location, locale);
  const statusText = pickText(profile.statusText, locale) || dict.home.defaultStatus;

  return (
    <header className="flex flex-col items-center text-center lg:items-start lg:text-left animate-fade-up">
      {/* Avatar */}
      <div className="relative">
        <Image
          src={avatarSrc}
          alt={profile.name}
          width={112}
          height={112}
          priority
          unoptimized={avatarSrc.endsWith(".svg") || avatarSrc.startsWith("data:")}
          className="size-24 rounded-full border border-border object-cover shadow-lg sm:size-28"
        />
      </div>

      {/* Status: yashil miltillovchi indikator */}
      {profile.available && (
        <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-600 dark:text-emerald-400">
          <span className="relative flex size-2">
            <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-500 opacity-75" />
            <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
          </span>
          {statusText}
        </div>
      )}

      {/* Ism va kasb */}
      <h1 className="mt-4 text-2xl font-bold tracking-tight sm:text-3xl">{profile.name}</h1>
      <p className="mt-1 text-sm font-medium text-muted">{role}</p>

      {/* Bio */}
      <p className="mt-4 max-w-md text-[15px] leading-relaxed text-foreground/80">{bio}</p>

      {location && (
        <p className="mt-3 inline-flex items-center gap-1.5 text-xs text-muted">
          <MapPin className="size-3.5" aria-hidden="true" />
          {location}
        </p>
      )}

      {/* Ijtimoiy tarmoqlar — faqat database.json da borlari ko'rinadi */}
      {socials.length > 0 && (
        <nav aria-label={dict.home.socialsNav} className="mt-6">
          <ul className="flex flex-wrap items-center justify-center gap-3 lg:justify-start">
            {socials.map((item) => {
              const entry = findSocial(item.platform);
              if (!entry) return null;
              const isMail = item.url.startsWith("mailto:");
              return (
                <li key={item.id}>
                  <a
                    href={item.url}
                    target={isMail ? undefined : "_blank"}
                    rel="noopener noreferrer"
                    aria-label={entry.name}
                    title={entry.name}
                    className="group relative flex size-11 items-center justify-center rounded-full border border-border bg-card text-foreground/80 transition-all duration-200 hover:-translate-y-0.5 hover:border-border-hover hover:text-foreground active:scale-90"
                  >
                    <CatalogIconView icon={entry.icon} className="size-[18px] text-[13px]" />
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>
      )}
    </header>
  );
}
