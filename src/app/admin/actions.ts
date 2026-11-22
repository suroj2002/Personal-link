"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { createSession, destroySession, isAuthenticated, isPasswordConfigured, verifyPassword } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { getServerLocale } from "@/lib/locale";
import { sanitizeLocalized, type LocalizedText } from "@/lib/i18n";
import { findMarketplace, findSocial } from "@/data/catalog";
import { THEME_IDS } from "@/lib/themes";
import type { Database, Profile, ProjectItem, ShowcaseItem, ThemeId } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  error?: string;
  db?: Database;
}

async function ensureAdmin(): Promise<void> {
  if (!(await isAuthenticated())) {
    throw new Error("Unauthorized");
  }
}

function sanitizeUrl(raw: string, isEmail = false): string {
  const val = raw.trim();
  if (!val) return "";
  if (isEmail) {
    return val.startsWith("mailto:") ? val : `mailto:${val}`;
  }
  if (/^(https?:\/\/|mailto:|\/)/i.test(val)) return val;
  if (/^javascript:/i.test(val)) return "";
  return `https://${val}`;
}

function hasAnyText(val: LocalizedText): boolean {
  return Boolean(val.uz.trim() || val.ru.trim() || val.en.trim());
}

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin");
}

/* ---------------- Autentifikatsiya ---------------- */

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  const locale = await getServerLocale();
  const msg = {
    noCfg: {
      uz: "Serverda ADMIN_PASSWORD sozlanmagan (.env.local faylini tekshiring).",
      ru: "На сервере не задан ADMIN_PASSWORD (проверьте .env.local).",
      en: "ADMIN_PASSWORD is not configured on the server.",
    },
    empty: {
      uz: "Parolni kiriting.",
      ru: "Введите пароль.",
      en: "Enter the password.",
    },
    wrong: {
      uz: "Parol noto'g'ri.",
      ru: "Неверный пароль.",
      en: "Incorrect password.",
    },
  };

  if (!isPasswordConfigured()) {
    return { error: msg.noCfg[locale] };
  }
  const password = String(formData.get("password") ?? "");
  if (!password) {
    return { error: msg.empty[locale] };
  }
  if (!verifyPassword(password)) {
    return { error: msg.wrong[locale] };
  }
  await createSession();
  revalidatePath("/admin");
  return {};
}

export async function logoutAction(): Promise<void> {
  await destroySession();
  revalidatePath("/admin");
}

/* ---------------- Profil ---------------- */

export async function updateProfileAction(input: Profile): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const db = await updateDb((draft) => {
      draft.profile = {
        name: input.name.trim() || "Developer",
        role: sanitizeLocalized(input.role),
        bio: sanitizeLocalized(input.bio),
        location: sanitizeLocalized(input.location),
        avatar: input.avatar.trim() || "/avatar.svg",
        available: Boolean(input.available),
        statusText: sanitizeLocalized(input.statusText, "Buyurtmalar uchun ochiq"),
        siteUrl: sanitizeUrl(input.siteUrl) || "https://example.com",
        techStack: input.techStack.map((t) => t.trim()).filter(Boolean),
        contact: {
          label: sanitizeLocalized(input.contact.label, "Bog'lanish"),
          description: sanitizeLocalized(input.contact.description),
          url: sanitizeUrl(input.contact.url),
        },
      };
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

/* ---------------- Xizmatlar va Loyihalar ---------------- */

export async function upsertProjectAction(input: Omit<ProjectItem, "id"> & { id?: string }): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const title = sanitizeLocalized(input.title);
    if (!hasAnyText(title)) {
      return { ok: false, error: "Kamida bitta tilda sarlavha kiriting / Title required." };
    }

    const theme: ThemeId = THEME_IDS.includes(input.theme) ? input.theme : "blue";
    const clean: ProjectItem = {
      id: input.id || `p-${randomUUID().slice(0, 8)}`,
      title,
      description: sanitizeLocalized(input.description),
      tags: input.tags.map((t) => t.trim()).filter(Boolean),
      theme,
      projectUrl: sanitizeUrl(input.projectUrl),
    };

    const db = await updateDb((draft) => {
      const idx = draft.projects.findIndex((p) => p.id === clean.id);
      if (idx >= 0) {
        clean.showcaseItems = draft.projects[idx].showcaseItems ?? [];
        draft.projects[idx] = clean;
      } else {
        clean.showcaseItems = [];
        draft.projects.push(clean);
      }
    });
    revalidateAll();
    revalidatePath(`/loyihalar/${clean.id}`);
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

export async function upsertShowcaseItemAction(
  categoryId: string,
  input: {
    id?: string;
    title: LocalizedText;
    description: LocalizedText;
    tags: string[];
    slideHtml?: string;
    liveUrl?: string;
  },
): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const title = sanitizeLocalized(input.title);
    if (!hasAnyText(title)) {
      return { ok: false, error: "Kamida bitta tilda loyiha nomini kiriting / Project title required." };
    }

    const slideHtml = (input.slideHtml ?? "").trim();
    const liveUrl = sanitizeUrl(input.liveUrl ?? "");

    const db = await updateDb((draft) => {
      const cat = draft.projects.find((p) => p.id === categoryId);
      if (!cat) throw new Error("Section not found.");
      cat.showcaseItems = cat.showcaseItems ?? [];

      if (input.id) {
        const idx = cat.showcaseItems.findIndex((s) => s.id === input.id);
        if (idx < 0) throw new Error("Item not found.");
        const prev = cat.showcaseItems[idx];
        const nextSlideHtml = slideHtml || prev.slideHtml;
        const nextEmbedUrl = slideHtml ? undefined : prev.embedUrl;
        if (!nextSlideHtml && !nextEmbedUrl && !liveUrl) {
          throw new Error("Kamida slayd HTML fayli yoki loyiha havolasini kiriting.");
        }
        cat.showcaseItems[idx] = {
          id: prev.id,
          title,
          description: sanitizeLocalized(input.description),
          tags: input.tags.map((t) => t.trim()).filter(Boolean),
          ...(nextSlideHtml ? { slideHtml: nextSlideHtml } : {}),
          ...(nextEmbedUrl ? { embedUrl: nextEmbedUrl } : {}),
          ...(liveUrl ? { liveUrl } : {}),
        };
      } else {
        if (!slideHtml && !liveUrl) {
          throw new Error("Kamida slayd HTML fayli yoki loyiha havolasini kiriting.");
        }
        const item: ShowcaseItem = {
          id: `item-${randomUUID().slice(0, 8)}`,
          title,
          description: sanitizeLocalized(input.description),
          tags: input.tags.map((t) => t.trim()).filter(Boolean),
          ...(slideHtml ? { slideHtml } : {}),
          ...(liveUrl ? { liveUrl } : {}),
        };
        cat.showcaseItems.push(item);
      }
    });
    revalidateAll();
    revalidatePath(`/loyihalar/${categoryId}`);
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

export async function deleteShowcaseItemAction(
  categoryId: string,
  itemId: string,
): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const db = await updateDb((draft) => {
      const cat = draft.projects.find((p) => p.id === categoryId);
      if (cat && cat.showcaseItems) {
        cat.showcaseItems = cat.showcaseItems.filter((s) => s.id !== itemId);
      }
    });
    revalidateAll();
    revalidatePath(`/loyihalar/${categoryId}`);
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

export async function deleteProjectAction(id: string): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const db = await updateDb((draft) => {
      draft.projects = draft.projects.filter((p) => p.id !== id);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

/* ---------------- Frilans birjalari ---------------- */

export async function upsertMarketplaceAction(input: {
  id?: string;
  platform: string;
  description: LocalizedText;
  url: string;
}): Promise<ActionResult> {
  try {
    await ensureAdmin();
    if (!findMarketplace(input.platform)) {
      return { ok: false, error: "Invalid marketplace" };
    }
    const url = sanitizeUrl(input.url);
    if (!url) return { ok: false, error: "URL required" };

    const id = input.id || `m-${randomUUID().slice(0, 8)}`;
    const description = sanitizeLocalized(input.description);
    const db = await updateDb((draft) => {
      const item = { id, platform: input.platform, description, url };
      const idx = draft.marketplaces.findIndex((m) => m.id === id);
      if (idx >= 0) draft.marketplaces[idx] = item;
      else draft.marketplaces.push(item);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

export async function deleteMarketplaceAction(id: string): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const db = await updateDb((draft) => {
      draft.marketplaces = draft.marketplaces.filter((m) => m.id !== id);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

/* ---------------- Ijtimoiy tarmoqlar ---------------- */

export async function upsertSocialAction(input: {
  id?: string;
  platform: string;
  url: string;
}): Promise<ActionResult> {
  try {
    await ensureAdmin();
    if (!findSocial(input.platform)) {
      return { ok: false, error: "Invalid social network" };
    }
    const url = sanitizeUrl(input.url, input.platform === "email");
    if (!url) return { ok: false, error: "URL required" };

    const id = input.id || `s-${randomUUID().slice(0, 8)}`;
    const db = await updateDb((draft) => {
      const item = { id, platform: input.platform, url };
      const idx = draft.socials.findIndex((s) => s.id === id);
      if (idx >= 0) draft.socials[idx] = item;
      else draft.socials.push(item);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}

export async function deleteSocialAction(id: string): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const db = await updateDb((draft) => {
      draft.socials = draft.socials.filter((s) => s.id !== id);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Error" };
  }
}
