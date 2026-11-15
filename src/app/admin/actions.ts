"use server";

import { randomUUID } from "crypto";
import { revalidatePath } from "next/cache";
import { createSession, destroySession, isAuthenticated, isPasswordConfigured, verifyPassword } from "@/lib/auth";
import { updateDb } from "@/lib/db";
import { findMarketplace, findSocial } from "@/data/catalog";
import { THEME_IDS } from "@/lib/themes";
import type { Database, Profile, ProjectItem, ThemeId } from "@/lib/types";

export interface ActionResult {
  ok: boolean;
  error?: string;
  db?: Database;
}

async function ensureAdmin(): Promise<void> {
  if (!(await isAuthenticated())) {
    throw new Error("Ruxsat yo'q. Iltimos, qayta tizimga kiring.");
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

function revalidateAll() {
  revalidatePath("/");
  revalidatePath("/admin");
}

/* ---------------- Autentifikatsiya ---------------- */

export async function loginAction(
  _prev: { error?: string } | null,
  formData: FormData,
): Promise<{ error?: string }> {
  if (!isPasswordConfigured()) {
    return { error: "Serverda ADMIN_PASSWORD sozlanmagan (.env.local faylini tekshiring)." };
  }
  const password = String(formData.get("password") ?? "");
  if (!password) {
    return { error: "Parolni kiriting." };
  }
  if (!verifyPassword(password)) {
    return { error: "Parol noto'g'ri." };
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
        role: input.role.trim(),
        bio: input.bio.trim(),
        location: input.location.trim(),
        avatar: input.avatar.trim() || "/avatar.svg",
        available: Boolean(input.available),
        statusText: input.statusText.trim() || "Buyurtmalar uchun ochiq",
        siteUrl: sanitizeUrl(input.siteUrl) || "https://example.com",
        techStack: input.techStack.map((t) => t.trim()).filter(Boolean),
        contact: {
          label: input.contact.label.trim() || "Bog'lanish",
          description: input.contact.description.trim(),
          url: sanitizeUrl(input.contact.url),
        },
      };
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Saqlashda xato" };
  }
}

/* ---------------- Xizmatlar va Loyihalar ---------------- */

export async function upsertProjectAction(input: Omit<ProjectItem, "id"> & { id?: string }): Promise<ActionResult> {
  try {
    await ensureAdmin();
    const title = input.title.trim();
    if (!title) return { ok: false, error: "Sarlavha kiritilishi shart." };

    const theme: ThemeId = THEME_IDS.includes(input.theme) ? input.theme : "blue";
    const clean: ProjectItem = {
      id: input.id || `p-${randomUUID().slice(0, 8)}`,
      title,
      description: input.description.trim(),
      tags: input.tags.map((t) => t.trim()).filter(Boolean),
      theme,
      projectUrl: sanitizeUrl(input.projectUrl),
    };

    const db = await updateDb((draft) => {
      const idx = draft.projects.findIndex((p) => p.id === clean.id);
      if (idx >= 0) draft.projects[idx] = clean;
      else draft.projects.push(clean);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Saqlashda xato" };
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
    return { ok: false, error: err instanceof Error ? err.message : "O'chirishda xato" };
  }
}

/* ---------------- Frilans birjalari ---------------- */

export async function upsertMarketplaceAction(input: {
  id?: string;
  platform: string;
  description: string;
  url: string;
}): Promise<ActionResult> {
  try {
    await ensureAdmin();
    if (!findMarketplace(input.platform)) {
      return { ok: false, error: "Katalogdan birjani tanlang." };
    }
    const url = sanitizeUrl(input.url);
    if (!url) return { ok: false, error: "Profil havolasini kiriting." };

    const id = input.id || `m-${randomUUID().slice(0, 8)}`;
    const db = await updateDb((draft) => {
      const item = { id, platform: input.platform, description: input.description.trim(), url };
      const idx = draft.marketplaces.findIndex((m) => m.id === id);
      if (idx >= 0) draft.marketplaces[idx] = item;
      else draft.marketplaces.push(item);
    });
    revalidateAll();
    return { ok: true, db };
  } catch (err) {
    return { ok: false, error: err instanceof Error ? err.message : "Saqlashda xato" };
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
    return { ok: false, error: err instanceof Error ? err.message : "O'chirishda xato" };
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
      return { ok: false, error: "Katalogdan ijtimoiy tarmoqni tanlang." };
    }
    const url = sanitizeUrl(input.url, input.platform === "email");
    if (!url) return { ok: false, error: "Profil havolasini kiriting." };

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
    return { ok: false, error: err instanceof Error ? err.message : "Saqlashda xato" };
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
    return { ok: false, error: err instanceof Error ? err.message : "O'chirishda xato" };
  }
}
