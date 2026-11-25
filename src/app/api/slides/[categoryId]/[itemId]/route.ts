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

  const resetScript = `<script>window.addEventListener("DOMContentLoaded",function(){var b=document.querySelector("#dots-container button");if(b)b.click();});</script>`;
  const html = slide.html.includes("</body>")
    ? slide.html.replace("</body>", `${resetScript}</body>`)
    : `${slide.html}${resetScript}`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
