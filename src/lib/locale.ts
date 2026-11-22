import { cookies } from "next/headers";
import { DEFAULT_LOCALE, isLocale, type Locale } from "./i18n";

export const LOCALE_COOKIE = "locale";

/**
 * Server tomonida joriy tilni aniqlash:
 *  1. ?lang=uz|ru|en query parametri (agar berilgan bo'lsa)
 *  2. "locale" cookie
 *  3. Standart til ("uz")
 */
export async function getServerLocale(queryLang?: string | string[]): Promise<Locale> {
  const param = Array.isArray(queryLang) ? queryLang[0] : queryLang;
  if (isLocale(param)) return param;

  const store = await cookies();
  const cookieVal = store.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieVal)) return cookieVal;

  return DEFAULT_LOCALE;
}
