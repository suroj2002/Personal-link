import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";
import { pickSlide } from "@/lib/i18n";
import { getServerLocale } from "@/lib/locale";

export const dynamic = "force-dynamic";

const VIEWPORT_FIT_STYLE = `<style id="hub-viewport-fit">
  html, body {
    height: 100dvh !important;
    min-height: 100dvh !important;
    overflow: hidden !important;
    padding: 0.75rem !important;
  }
  body > main {
    max-width: 56rem !important;
    width: 100% !important;
    max-height: calc(100dvh - 1.5rem) !important;
    display: flex !important;
    flex-direction: column !important;
  }
  body > main > header,
  body > main > footer {
    flex-shrink: 0 !important;
    padding: 0.65rem 1.25rem !important;
  }
  #carousel-viewport {
    flex: 1 1 0% !important;
    min-height: 0 !important;
    overflow: hidden !important;
  }
  #carousel-track {
    height: 100% !important;
  }
  #carousel-track > section {
    height: 100% !important;
    min-height: 0 !important;
    overflow-y: auto !important;
    padding: 1rem 1.5rem !important;
  }
  #carousel-track h1 {
    font-size: clamp(1.3rem, 2.6vw, 2.15rem) !important;
    line-height: 1.15 !important;
  }
  #carousel-track h2 {
    font-size: clamp(1.1rem, 2vw, 1.5rem) !important;
    line-height: 1.2 !important;
  }
  .grid-cols-3 > div > div:first-child {
    white-space: nowrap !important;
  }
</style>`;

const RESET_SCRIPT = `<script>
  window.addEventListener("DOMContentLoaded", function () {
    var b = document.querySelector("#dots-container button");
    if (b) b.click();
  });
</script>`;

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

  let html = slide.html;
  html = html.includes("</head>")
    ? html.replace("</head>", `${VIEWPORT_FIT_STYLE}</head>`)
    : `${VIEWPORT_FIT_STYLE}${html}`;
  html = html.includes("</body>")
    ? html.replace("</body>", `${RESET_SCRIPT}</body>`)
    : `${html}${RESET_SCRIPT}`;

  return new NextResponse(html, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
