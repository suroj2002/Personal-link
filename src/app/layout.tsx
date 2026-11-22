import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { readDb } from "@/lib/db";
import { pickText, type Locale } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale";
import "./globals.css";

// Google shriftini build vaqtida yuklab, o'z-o'zidan xostlash (tezkor, CLS yo'q)
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });

const OG_LOCALES: Record<Locale, string> = {
  uz: "uz_UZ",
  ru: "ru_RU",
  en: "en_US",
};

function toSafeUrl(raw: string): URL {
  try {
    return new URL(raw);
  } catch {
    return new URL("https://example.com");
  }
}

/* ---------- Dinamik SEO metadata (database.json va joriy til asosida) ---------- */
export async function generateMetadata(): Promise<Metadata> {
  const [{ profile }, locale] = await Promise.all([readDb(), getServerLocale()]);
  const role = pickText(profile.role, locale);
  const bio = pickText(profile.bio, locale);
  const title = role ? `${profile.name} — ${role}` : profile.name;
  const siteUrl = toSafeUrl(profile.siteUrl);

  return {
    metadataBase: siteUrl,
    title: {
      default: title,
      template: `%s | ${profile.name}`,
    },
    description: bio,
    keywords: [profile.name, role, ...profile.techStack, "portfolio", "freelance", "links"],
    authors: [{ name: profile.name, url: siteUrl.toString() }],
    creator: profile.name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "profile",
      url: siteUrl.toString(),
      title,
      description: bio,
      siteName: profile.name,
      locale: OG_LOCALES[locale],
      images: [{ url: profile.avatar || "/avatar.svg", width: 400, height: 400, alt: profile.name }],
    },
    twitter: {
      card: "summary",
      title,
      description: bio,
      images: [profile.avatar || "/avatar.svg"],
    },
    robots: { index: true, follow: true },
    icons: { icon: profile.avatar || "/avatar.svg" },
  };
}

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: [
    { media: "(prefers-color-scheme: dark)", color: "#09090B" },
    { media: "(prefers-color-scheme: light)", color: "#FAFAFA" },
  ],
};

/**
 * Sahifa chizilishidan OLDIN mavzuni qo'llaydigan skript.
 * Bu "oq chaqnash" (flash) muammosining oldini oladi. Standart mavzu — dark.
 */
const themeScript = `(function(){try{var t=localStorage.getItem('theme');if(t!=='light'){document.documentElement.classList.add('dark')}}catch(e){document.documentElement.classList.add('dark')}})();`;

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const locale = await getServerLocale();

  return (
    <html lang={locale} className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
