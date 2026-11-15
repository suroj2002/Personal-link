import { createHmac, timingSafeEqual } from "crypto";
import { cookies } from "next/headers";

/**
 * Oddiy, lekin xavfsiz parolli autentifikatsiya.
 * - Parol .env.local dagi ADMIN_PASSWORD dan olinadi.
 * - Kirgandan so'ng "muddati.imzo" ko'rinishidagi HMAC-imzolangan httpOnly cookie o'rnatiladi.
 * - Parol o'zgartirilsa, barcha eski sessiyalar avtomatik bekor bo'ladi.
 */

const COOKIE_NAME = "admin_session";
const MAX_AGE_SECONDS = 60 * 60 * 24 * 7; // 7 kun

export function isPasswordConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSWORD);
}

function getSecret(): string {
  const secret = process.env.ADMIN_PASSWORD;
  if (!secret) throw new Error("ADMIN_PASSWORD .env.local faylida o'rnatilmagan");
  return secret;
}

function sign(value: string): string {
  return createHmac("sha256", getSecret()).update(value).digest("hex");
}

/** Ikki satrni vaqt bo'yicha xavfsiz solishtirish (timing attack'dan himoya) */
function safeEqual(a: string, b: string): boolean {
  const ab = Buffer.from(a);
  const bb = Buffer.from(b);
  return ab.length === bb.length && timingSafeEqual(ab, bb);
}

/** Kiritilgan parol to'g'rimi */
export function verifyPassword(input: string): boolean {
  if (!isPasswordConfigured()) return false;
  // Uzunlikni oshkor qilmaslik uchun hash'larni solishtiramiz
  return safeEqual(sign(input), sign(getSecret()));
}

export async function createSession(): Promise<void> {
  const expires = Date.now() + MAX_AGE_SECONDS * 1000;
  const token = `${expires}.${sign(String(expires))}`;
  const store = await cookies();
  store.set(COOKIE_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE_SECONDS,
  });
}

export async function destroySession(): Promise<void> {
  const store = await cookies();
  store.delete(COOKIE_NAME);
}

/** Joriy so'rov admin tomonidan yuborilganmi */
export async function isAuthenticated(): Promise<boolean> {
  if (!isPasswordConfigured()) return false;
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return false;

  const [expires, signature] = token.split(".");
  if (!expires || !signature || Number(expires) < Date.now()) return false;
  return safeEqual(signature, sign(expires));
}
