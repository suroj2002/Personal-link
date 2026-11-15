import { NextResponse } from "next/server";
import { readDb } from "@/lib/db";

export const dynamic = "force-dynamic";

/**
 * GET /api/database — joriy src/data/database.json ma'lumotlarini qaytaradi.
 */
export async function GET() {
  try {
    const db = await readDb();
    return NextResponse.json(db);
  } catch {
    return NextResponse.json({ error: "Ma'lumotlar bazasini o'qishda xato" }, { status: 500 });
  }
}
