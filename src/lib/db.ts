import fsSync, { promises as fs } from "fs";
import path from "path";
import { cache } from "react";
import { getStore } from "@netlify/blobs";
import { normalizeText, type LocalizedText, type TextValue } from "./i18n";
import type { Database, InquiryItem, ProjectPricing } from "./types";

/**
 * Lokal / Railway Volume JSON va Netlify Blobs "ma'lumotlar bazasi" bilan ishlash.
 * - Netlify muhitida (NETLIFY_BLOBS_CONTEXT mavjud bo'lganda) ma'lumotlar Netlify Blobs da saqlanadi.
 * - Railway'da /data Volume ulangan bo'lsa, /data/database.json da saqlanadi.
 * - Aks holda lokal src/data/database.json ishlatiladi.
 */

const SEED_PATH = path.join(process.cwd(), "src", "data", "database.json");
const BLOB_KEY = "database";

function hasNetlifyBlobs(): boolean {
  return Boolean(
    (globalThis as { netlifyBlobsContext?: unknown }).netlifyBlobsContext ||
      process.env.NETLIFY_BLOBS_CONTEXT,
  );
}

function getBlobsStore() {
  const ctx = process.env.CONTEXT;
  const name = ctx && ctx !== "production" ? "link-hub-data-preview" : "link-hub-data";
  return getStore({ name, consistency: "strong" });
}

function withTimeout<T>(promise: Promise<T>, ms: number, label: string): Promise<T> {
  return Promise.race([
    promise,
    new Promise<never>((_, reject) =>
      setTimeout(() => reject(new Error(`${label} timed out after ${ms}ms`)), ms),
    ),
  ]);
}

function resolveDbPath(): string {
  if (process.env.DATABASE_FILE) return process.env.DATABASE_FILE;
  if (fsSync.existsSync("/data")) return "/data/database.json";
  return SEED_PATH;
}

const DB_PATH = resolveDbPath();

interface RawShowcaseItem {
  id: string;
  title: TextValue;
  description: TextValue;
  tags: string[];
  slideHtml?: TextValue;
  embedUrl?: TextValue;
  liveUrl?: string;
}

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
    pricing?: Partial<ProjectPricing>;
    showcaseItems?: RawShowcaseItem[];
  }[];
  inquiries?: InquiryItem[];
}

function hasAnyLocalized(val: LocalizedText): boolean {
  return Boolean(val.uz || val.ru || val.en);
}

function normalizePricing(raw?: Partial<ProjectPricing>): ProjectPricing | undefined {
  if (!raw) return undefined;
  const usd = typeof raw.usd === "string" ? raw.usd.trim() : "";
  const uz = typeof raw.uz === "string" ? raw.uz.trim() : "";
  const ru = typeof raw.ru === "string" ? raw.ru.trim() : "";
  if (!usd && !uz && !ru) return undefined;
  return {
    usd,
    ...(uz ? { uz } : {}),
    ...(ru ? { ru } : {}),
  };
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
    projects: (raw.projects ?? []).map(({ pricing: rawPricing, ...rest }) => {
      const pricing = normalizePricing(rawPricing);
      return {
        ...rest,
        title: normalizeText(rest.title),
        description: normalizeText(rest.description),
        ...(pricing ? { pricing } : {}),
        showcaseItems: (rest.showcaseItems ?? []).map((s) => {
          const slideHtml = s.slideHtml ? normalizeText(s.slideHtml) : undefined;
          const embedUrl = s.embedUrl ? normalizeText(s.embedUrl) : undefined;
          return {
            id: s.id,
            title: normalizeText(s.title),
            description: normalizeText(s.description),
            tags: s.tags ?? [],
            ...(slideHtml && hasAnyLocalized(slideHtml) ? { slideHtml } : {}),
            ...(embedUrl && hasAnyLocalized(embedUrl) ? { embedUrl } : {}),
            ...(s.liveUrl ? { liveUrl: s.liveUrl } : {}),
          };
        }),
      };
    }),
    inquiries: Array.isArray(raw.inquiries) ? raw.inquiries : [],
  };
}

async function readSeedDb(): Promise<Database> {
  const seedRaw = await fs.readFile(SEED_PATH, "utf-8");
  return normalizeDatabase(JSON.parse(seedRaw) as RawDatabase);
}

async function readDbFromStorage(): Promise<Database> {
  if (hasNetlifyBlobs()) {
    try {
      const store = getBlobsStore();
      const existing = (await withTimeout(
        store.get(BLOB_KEY, { type: "json" }),
        6000,
        "blobs.get",
      )) as RawDatabase | null;
      if (existing) {
        return normalizeDatabase(existing);
      }
      const seed = await readSeedDb();
      await withTimeout(store.setJSON(BLOB_KEY, seed, { onlyIfNew: true }), 6000, "blobs.setJSON");
      return seed;
    } catch (err) {
      console.error("[db] Netlify Blobs fallback to seed:", err);
      return readSeedDb();
    }
  }

  try {
    const raw = await fs.readFile(DB_PATH, "utf-8");
    return normalizeDatabase(JSON.parse(raw) as RawDatabase);
  } catch (err) {
    const code = (err as NodeJS.ErrnoException)?.code;
    if (code === "ENOENT" && DB_PATH !== SEED_PATH) {
      const db = await readSeedDb();
      await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
      await fs.writeFile(DB_PATH, JSON.stringify(db, null, 2) + "\n", "utf-8");
      return db;
    }
    throw err;
  }
}

/**
 * Bazani o'qish — bitta HTTP so'rov ichida (layout + metadata + page)
 * faqat 1 marta o'qilishi uchun React.cache bilan o'ralgan.
 */
export const readDb = cache(readDbFromStorage);

/**
 * Bir vaqtda kelgan yozish so'rovlari bir-birini buzmasligi uchun
 * barcha o'zgarishlar navbat (promise zanjiri) orqali ketma-ket bajariladi.
 */
let queue: Promise<unknown> = Promise.resolve();

/**
 * Bazani o'zgartirish: joriy holatni oladi, mutator funksiyani qo'llaydi va saqlaydi.
 * Netlify'da Blobs store ga, lokal/Railway'da esa atomik tarzda diskka yoziladi.
 */
export function updateDb(mutator: (db: Database) => void | Promise<void>): Promise<Database> {
  const task = queue.then(async () => {
    const db = await readDbFromStorage();
    await mutator(db);
    if (hasNetlifyBlobs()) {
      await getBlobsStore().setJSON(BLOB_KEY, db);
      return db;
    }
    await fs.mkdir(path.dirname(DB_PATH), { recursive: true });
    const tmp = `${DB_PATH}.tmp`;
    await fs.writeFile(tmp, JSON.stringify(db, null, 2) + "\n", "utf-8");
    await fs.rename(tmp, DB_PATH);
    return db;
  });
  queue = task.catch(() => undefined);
  return task;
}
