import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { pickSlide } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

export async function GET(
  req: Request,
  context: { params: Promise<{ categoryId: string; itemId: string }> },
) {
  const { categoryId, itemId } = await context.params;
  const langParam = new URL(req.url).searchParams.get("lang") ?? undefined;
  const [db, locale] = await Promise.all([readDb(), getServerLocale(langParam)]);

  const category = db.projects.find((p) => p.id === categoryId);
  const item = category?.showcaseItems?.find((s) => s.id === itemId);
  const slide = item ? pickSlide(item.slideHtml, undefined, locale) : null;

  if (!slide || slide.kind !== "html") {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(slide.html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
