import { readDb } from "@/lib/db";
import { getServerLocale } from "@/lib/locale";
import HomeClient from "@/components/HomeClient";

export const dynamic = "force-dynamic";

interface HomePageProps {
  searchParams: Promise<{ lang?: string | string[] }>;
}

/**
 * Bosh sahifa — Server Component.
 * Barcha ma'lumotlar bazadan o'qiladi va Client Componentga beriladi (til almashtirish 0ms kechikishsiz ishlashi uchun).
 */
export default async function HomePage({ searchParams }: HomePageProps) {
  const params = await searchParams;
  const [db, locale] = await Promise.all([readDb(), getServerLocale(params?.lang)]);
  const { inquiries: _inquiries, ...publicDb } = db;
  void _inquiries;

  return <HomeClient db={publicDb} initialLocale={locale} />;
}
