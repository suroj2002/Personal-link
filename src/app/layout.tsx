import type { Metadata, Viewport } from "next";
import { Geist } from "next/font/google";
import { readDb } from "@/lib/db";
import "./globals.css";

// Google shriftini build vaqtida yuklab, o'z-o'zidan xostlash (tezkor, CLS yo'q)
const geist = Geist({ subsets: ["latin"], variable: "--font-geist-sans", display: "swap" });

function toSafeUrl(raw: string): URL {
  try {
    return new URL(raw);
  } catch {
    return new URL("https://example.com");
  }
}

/* ---------- Dinamik SEO metadata (database.json dan) ---------- */
export async function generateMetadata(): Promise<Metadata> {
  const { profile } = await readDb();
  const title = `${profile.name} — ${profile.role}`;
  const siteUrl = toSafeUrl(profile.siteUrl);

  return {
    metadataBase: siteUrl,
    title: {
      default: title,
      template: `%s | ${profile.name}`,
    },
    description: profile.bio,
    keywords: [profile.name, profile.role, ...profile.techStack, "portfolio", "freelance", "links"],
    authors: [{ name: profile.name, url: siteUrl.toString() }],
    creator: profile.name,
    alternates: { canonical: "/" },
    openGraph: {
      type: "profile",
      url: siteUrl.toString(),
      title,
      description: profile.bio,
      siteName: profile.name,
      locale: "uz_UZ",
      images: [{ url: profile.avatar || "/avatar.svg", width: 400, height: 400, alt: profile.name }],
    },
    twitter: {
      card: "summary",
      title,
      description: profile.bio,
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

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="uz" className={geist.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeScript }} />
      </head>
      <body className="min-h-dvh font-sans antialiased">{children}</body>
    </html>
  );
}
