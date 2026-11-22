import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

export async function GET(
  _req: Request,
  context: { params: Promise<{ categoryId: string; itemId: string }> },
) {
  const { categoryId, itemId } = await context.params;
  const db = await readDb();
  const category = db.projects.find((p) => p.id === categoryId);
  const item = category?.showcaseItems?.find((s) => s.id === itemId);

  if (!item?.slideHtml) {
    return new NextResponse("Not found", { status: 404 });
  }

  return new NextResponse(item.slideHtml, {
    status: 200,
    headers: { "Content-Type": "text/html; charset=utf-8" },
  });
}
