import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { NextResponse } from "next/server";
import { updateDb } from "@/lib/db";
import { isLocale, type Locale } from "@/lib/i18n";
import type { InquiryItem } from "@/lib/types";

const MAX_STORED_INQUIRIES = 200;

async function notifyTelegram(item: InquiryItem): Promise<void> {
  const token = process.env.TELEGRAM_BOT_TOKEN?.trim();
  const chatId = process.env.TELEGRAM_CHAT_ID?.trim();
  if (!token || !chatId) return;

  const lines = [
    "📩 Yangi mijoz so'rovi!",
    `👤 Ism: ${item.name}`,
    `📞 Aloqa: ${item.contact}`,
    ...(item.service ? [`🛠 Xizmat: ${item.service}`] : []),
    `🌐 Til: ${item.locale.toUpperCase()}`,
    `💬 Xabar:\n${item.message}`,
  ];

  try {
    await fetch(`https://api.telegram.org/bot${token}/sendMessage`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ chat_id: chatId, text: lines.join("\n") }),
      signal: AbortSignal.timeout(3000),
    });
  } catch {
    /* Telegram xabarnomasi asosiy saqlashga ta'sir qilmasligi kerak */
  }
}

/**
 * POST /api/inquiries — Telegram ishlatmaydigan mijozlar uchun qisqa so'rov qabul qiladi.
 */
export async function POST(req: Request) {
  try {
    const body = (await req.json()) as Record<string, unknown>;

    // Spam botlar uchun yashirin honeypot maydoni
    if (typeof body.website === "string" && body.website.trim().length > 0) {
      return NextResponse.json({ ok: true }, { status: 201 });
    }

    const name = typeof body.name === "string" ? body.name.trim() : "";
    const contact = typeof body.contact === "string" ? body.contact.trim() : "";
    const service = typeof body.service === "string" ? body.service.trim().slice(0, 120) : "";
    const message = typeof body.message === "string" ? body.message.trim() : "";
    const locale: Locale = typeof body.locale === "string" && isLocale(body.locale) ? body.locale : "uz";

    if (name.length < 1 || name.length > 80) {
      return NextResponse.json({ error: "Invalid name" }, { status: 400 });
    }
    if (contact.length < 3 || contact.length > 120) {
      return NextResponse.json({ error: "Invalid contact" }, { status: 400 });
    }
    if (message.length < 3 || message.length > 1500) {
      return NextResponse.json({ error: "Invalid message" }, { status: 400 });
    }

    const item: InquiryItem = {
      id: `inq-${randomUUID().slice(0, 8)}`,
      name,
      contact,
      ...(service ? { service } : {}),
      message,
      locale,
      createdAt: new Date().toISOString(),
      read: false,
    };

    await updateDb((draft) => {
      const current = draft.inquiries ?? [];
      draft.inquiries = [item, ...current].slice(0, MAX_STORED_INQUIRIES);
    });

    revalidatePath("/admin");
    void notifyTelegram(item);

    return NextResponse.json({ ok: true, id: item.id }, { status: 201 });
  } catch {
    return NextResponse.json({ error: "Failed to submit inquiry" }, { status: 500 });
  }
}
