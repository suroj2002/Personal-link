import { promises as fs } from "fs";
import path from "path";
import { normalizeText, type TextValue } from "./i18n";
import type { Database } from "./types";

/**
 * Lokal JSON "ma'lumotlar bazasi" bilan ishlash.
 * Faqat serverda (Server Components / Server Actions) chaqiriladi.
 */

const DB_PATH = path.join(process.cwd(), "src", "data", "database.json");

interface RawDatabase {
  profile: {
    name: string;
    role: TextValue;
    bio: TextValue;
    location: TextValue;
    avatar: string;
    available: boolean;
    statusText: TextValue;
    siteUrl: string;
    techStack: string[];
    contact: {
      label: TextValue;
      description: TextValue;
      url: string;
    };
  };
  socials: Database["socials"];
  marketplaces: {
    id: string;
    platform: string;
    description: TextValue;
    url: string;
  }[];
  projects: {
    id: string;
    title: TextValue;
    description: TextValue;
    tags: string[];
    theme: Database["projects"][number]["theme"];
    projectUrl: string;
  }[];
}

/** Eski bir tilli yoki qisman tarjima qilingan bazani { uz, ru, en } formatiga keltiradi */
function normalizeDatabase(raw: RawDatabase): Database {
  return {
    profile: {
      ...raw.profile,
      role: normalizeText(raw.profile.role),
      bio: normalizeText(raw.profile.bio),
      location: normalizeText(raw.profile.location),
      statusText: normalizeText(raw.profile.statusText),
      contact: {
        url: raw.profile.contact?.url ?? "",
        label: normalizeText(raw.profile.contact?.label),
        description: normalizeText(raw.profile.contact?.description),
      },
    },
    socials: raw.socials ?? [],
    marketplaces: (raw.marketplaces ?? []).map((m) => ({
      ...m,
      description: normalizeText(m.description),
    })),
    projects: (raw.projects ?? []).map((p) => ({
      ...p,
      title: normalizeText(p.title),
      description: normalizeText(p.description),
    })),
  };
}

/** Bazani o'qish */
export async function readDb(): Promise<Database> {
  const raw = await fs.readFile(DB_PATH, "utf-8");
  return normalizeDatabase(JSON.parse(raw) as RawDatabase);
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
