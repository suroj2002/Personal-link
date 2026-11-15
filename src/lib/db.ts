import { promises as fs } from "fs";
import path from "path";
import type { Database } from "./types";

/**
 * Lokal JSON "ma'lumotlar bazasi" bilan ishlash.
 * Faqat serverda (Server Components / Server Actions) chaqiriladi.
 */

const DB_PATH = path.join(process.cwd(), "src", "data", "database.json");

/** Bazani o'qish */
export async function readDb(): Promise<Database> {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return JSON.parse(raw) as Database;
}

/**
 * Bir vaqtda kelgan yozish so'rovlari bir-birini buzmasligi uchun
 * barcha o'zgarishlar navbat (promise zanjiri) orqali ketma-ket bajariladi.
 */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Bazani o'zgartirish: joriy holatni oladi, mutator funksiyani qo'llaydi va saqlaydi.
 * Fayl avval vaqtinchalik faylga yoziladi, so'ng almashtiriladi (atomik yozish) —
 * jarayon uzilib qolsa ham baza buzilmaydi.
 */
export function updateDb(mutator: (db: Database) => void | Promise<void>): Promise<Database> {
  const task = queue.then(async () => {
    const db = await readDb();
    await mutator(db);
    const tmp = `${DB_PATH}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2) + "\n", "utf-8");
    await fs.rename(tmp, DB_PATH);
    return db;
  });
  // Xato bo'lsa ham navbat to'xtab qolmasin
  queue = task.catch(() => undefined);
  return task;
}
