import { notFound } from "next/navigation";
import { readDb } from "@/lib/db";
import { getServerLocale } from "@/lib/locale";
import CategoryProjectsClient from "@/components/CategoryProjectsClient";

export const dynamic = "force-dynamic";

export default async function CategoryProjectsPage({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ lang?: string | string[] }>;
}) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const [{ projects }, locale] = await Promise.all([readDb(), getServerLocale(sp?.lang)]);
  const category = projects.find((p) => p.id === id);

  if (!category || !category.showcaseItems || category.showcaseItems.length === 0) {
    notFound();
  }

  return <CategoryProjectsClient category={category} initialLocale={locale} />;
}
