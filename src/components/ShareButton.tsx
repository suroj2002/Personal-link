"use client";

import { useCallback, useEffect, useState } from "react";
import { Check, Copy, Share2, X } from "lucide-react";
import { QRCodeSVG } from "qrcode.react";
import type { Dictionary } from "@/lib/i18n";

interface ShareButtonProps {
  siteUrl: string;
  name: string;
  role: string;
  labels: Dictionary["common"];
}

/**
 * "Ulashish" tugmasi:
 *  1) bosilganda sahifa havolasini buferga nusxalaydi;
 *  2) QR-kod ko'rsatilgan kichik modal oynani ochadi.
 */
export default function ShareButton({ siteUrl, name, role, labels }: ShareButtonProps) {
  const [open, setOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [url, setUrl] = useState(siteUrl);

  // Haqiqiy joriy manzilni olish (localhost yoki deploy domeni)
  useEffect(() => {
    setUrl(window.location.origin + window.location.pathname);
  }, []);

  /** Havolani buferga nusxalash (eski brauzerlar uchun zaxira usul bilan) */
  const copyLink = useCallback(async () => {
    try {
      await navigator.clipboard.writeText(url);
    } catch {
      const input = document.createElement("textarea");
      input.value = url;
      document.body.appendChild(input);
      input.select();
      document.execCommand("copy");
      input.remove();
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }, [url]);

  const handleOpen = () => {
    setOpen(true);
    void copyLink();
  };

  // Modal ochiq bo'lsa: Esc bilan yopish va fon aylanishini bloklash
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  /** Mobil qurilmalarda tizimning o'z "Share" menyusi */
  const nativeShare = async () => {
    try {
      await navigator.share({ title: name, text: role, url });
    } catch {
      /* foydalanuvchi bekor qildi */
    }
  };

  const canNativeShare = typeof navigator !== "undefined" && "share" in navigator;

  return (
    <>
      <button
        type="button"
        onClick={handleOpen}
        className="flex h-10 items-center justify-center gap-2 rounded-full border border-zinc-200 bg-white/90 px-3.5 text-sm font-medium text-zinc-900 shadow-sm backdrop-blur transition-all duration-200 hover:border-zinc-400 active:scale-95 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-zinc-100 dark:hover:border-zinc-500 dark:hover:bg-zinc-800 sm:min-w-[146px] sm:px-4"
      >
        <Share2 className="size-4 shrink-0" aria-hidden="true" />
        <span className="hidden whitespace-nowrap sm:inline">{labels.share}</span>
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-4 backdrop-blur-sm sm:items-center"
          onClick={() => setOpen(false)}
          role="dialog"
          aria-modal="true"
          aria-labelledby="share-title"
        >
          <div
            className="relative w-full max-w-sm rounded-3xl border border-zinc-200 bg-white p-6 text-zinc-900 shadow-2xl dark:border-zinc-800 dark:bg-zinc-900 dark:text-zinc-100 animate-fade-up"
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              onClick={() => setOpen(false)}
              aria-label={labels.close}
              className="absolute top-4 right-4 flex size-8 items-center justify-center rounded-full text-zinc-500 transition-colors hover:bg-zinc-100 hover:text-zinc-900 dark:text-zinc-400 dark:hover:bg-zinc-800 dark:hover:text-zinc-100"
            >
              <X className="size-4" />
            </button>

            <h2 id="share-title" className="text-lg font-semibold">
              {labels.shareTitle}
            </h2>
            <p className="mt-1 text-sm text-zinc-500 dark:text-zinc-400">{labels.shareDesc}</p>

            {/* QR-kod — oq fonda, har ikkala mavzuda ham o'qilishi uchun */}
            <div className="mx-auto mt-5 w-fit rounded-2xl border border-zinc-200 bg-white p-4 dark:border-transparent">
              <QRCodeSVG value={url} size={180} level="M" marginSize={0} />
            </div>

            {/* Havola + nusxalash */}
            <div className="mt-5 flex items-center gap-2 rounded-xl border border-zinc-200 bg-zinc-50 p-1.5 pl-3 dark:border-zinc-800 dark:bg-zinc-950">
              <span className="flex-1 truncate text-sm text-zinc-600 dark:text-zinc-400">{url.replace(/^https?:\/\//, "")}</span>
              <button
                type="button"
                onClick={copyLink}
                className="flex items-center gap-1.5 rounded-lg bg-zinc-900 px-3 py-1.5 text-xs font-semibold text-white transition-transform active:scale-95 dark:bg-zinc-100 dark:text-zinc-950"
              >
                {copied ? <Check className="size-3.5" /> : <Copy className="size-3.5" />}
                {copied ? labels.copied : labels.copy}
              </button>
            </div>

            {canNativeShare && (
              <button
                type="button"
                onClick={nativeShare}
                className="mt-3 flex w-full items-center justify-center gap-2 rounded-xl border border-zinc-200 py-2.5 text-sm font-medium transition-all hover:bg-zinc-100 active:scale-[0.98] dark:border-zinc-800 dark:hover:bg-zinc-800"
              >
                <Share2 className="size-4" /> {labels.nativeShare}
              </button>
            )}
          </div>
        </div>
      )}
    </>
  );
}
