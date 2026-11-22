import type { Metadata } from "next";
import { isAuthenticated, isPasswordConfigured } from "@/lib/auth";
import { readDb } from "@/lib/db";
import { getDict } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale";
import AdminDashboard from "@/components/admin/AdminDashboard";
import LoginForm from "@/components/admin/LoginForm";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  const locale = await getServerLocale();
  const dict = getDict(locale);
  return {
    title: dict.admin.panelTitle,
    robots: { index: false, follow: false },
  };
}

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const params = await searchParams;
  const [authed, locale] = await Promise.all([
    isAuthenticated(),
    getServerLocale(params?.lang),
  ]);

  if (!authed) {
    return <LoginForm passwordConfigured={isPasswordConfigured()} locale={locale} />;
  }

  const db = await readDb();
  return <AdminDashboard initialDb={db} locale={locale} />;
}
