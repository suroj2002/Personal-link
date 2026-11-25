"use client";

import { useCallback, useEffect, useRef, useState } from "react";

interface SlideFrameProps {
  title: string;
  src?: string;
  srcDoc?: string;
}

const EMBED_CSS = `
  html, body {
    min-height: 0 !important;
    height: auto !important;
    padding: 0 !important;
    margin: 0 !important;
    overflow: hidden !important;
    background: transparent !important;
  }
  body > main {
    max-width: 100% !important;
    width: 100% !important;
    border: none !important;
    border-radius: 0 !important;
    box-shadow: none !important;
    max-height: none !important;
    margin: 0 !important;
    background: transparent !important;
  }
  #carousel-viewport {
    overflow: hidden !important;
    flex: none !important;
    transition: height 0.25s ease;
    background: transparent !important;
  }
  #carousel-track {
    height: auto !important;
    align-items: flex-start !important;
  }
  #carousel-track > section {
    height: auto !important;
    min-height: 0 !important;
    overflow: visible !important;
    padding: 1.15rem 1.5rem !important;
  }
  body > main > header,
  body > main > footer {
    padding: 0.65rem 1.25rem !important;
  }
  #carousel-track h1 {
    font-size: clamp(1.3rem, 2.5vw, 2.05rem) !important;
    line-height: 1.15 !important;
  }
  #carousel-track h2 {
    font-size: clamp(1.1rem, 2vw, 1.45rem) !important;
    line-height: 1.2 !important;
  }
  .grid-cols-3 > div {
    display: flex;
    flex-direction: column;
    justify-content: center;
  }
  .grid-cols-3 > div > div:first-child {
    white-space: nowrap;
  }

  /* Dark rejim moslashuvi (oq iframe sakrashini bartaraf etish uchun) */
  html[data-hub-dark="true"] {
    color-scheme: dark;
  }
  html[data-hub-dark="true"] body {
    color: #f4f4f5 !important;
  }
  html[data-hub-dark="true"] body > main,
  html[data-hub-dark="true"] header,
  html[data-hub-dark="true"] footer,
  html[data-hub-dark="true"] #carousel-viewport {
    background-color: #18181b !important;
  }
  html[data-hub-dark="true"] footer {
    background-color: rgba(9, 9, 11, 0.45) !important;
  }
  html[data-hub-dark="true"] [class*="bg-white"] {
    background-color: #202024 !important;
  }
  html[data-hub-dark="true"] [class*="bg-slate-50"] {
    background-color: #1f1f24 !important;
  }
  html[data-hub-dark="true"] [class*="bg-slate-100"] {
    background-color: #27272a !important;
  }
  html[data-hub-dark="true"] [class*="bg-slate-300"] {
    background-color: #3f3f46 !important;
  }
  html[data-hub-dark="true"] [class*="bg-slate-200"] {
    background-color: #2e2e34 !important;
  }
  html[data-hub-dark="true"] [class*="border-slate-200"],
  html[data-hub-dark="true"] [class*="border-slate-300"] {
    border-color: #2e2e36 !important;
  }
  html[data-hub-dark="true"] [class*="text-slate-900"],
  html[data-hub-dark="true"] [class*="text-slate-800"] {
    color: #fafafa !important;
  }
  html[data-hub-dark="true"] [class*="text-slate-700"] {
    color: #e4e4e7 !important;
  }
  html[data-hub-dark="true"] [class*="text-slate-600"] {
    color: #d4d4d8 !important;
  }
  html[data-hub-dark="true"] [class*="text-slate-500"],
  html[data-hub-dark="true"] [class*="text-slate-400"] {
    color: #a1a1aa !important;
  }
  html[data-hub-dark="true"] [class*="ring-white"] {
    --tw-ring-color: #202024 !important;
  }
  html[data-hub-dark="true"] [class*="border-white"] {
    border-color: #202024 !important;
  }
  html[data-hub-dark="true"] [class*="from-white"] {
    --tw-gradient-from: rgba(24, 24, 27, 0.96) !important;
  }
  html[data-hub-dark="true"] [class*="via-white"] {
    --tw-gradient-via: rgba(24, 24, 27, 0.85) !important;
  }
  html[data-hub-dark="true"] [class*="to-white"] {
    --tw-gradient-to: rgba(24, 24, 27, 0.96) !important;
  }
  html[data-hub-dark="true"] [class*="bg-sky-50"] {
    background-color: rgba(14, 165, 233, 0.14) !important;
  }
  html[data-hub-dark="true"] [class*="border-sky-200"] {
    border-color: rgba(56, 189, 248, 0.28) !important;
  }
  html[data-hub-dark="true"] [class*="text-sky-600"],
  html[data-hub-dark="true"] [class*="text-sky-700"],
  html[data-hub-dark="true"] [class*="text-sky-800"] {
    color: #38bdf8 !important;
  }
  html[data-hub-dark="true"] [class*="bg-emerald-50"] {
    background-color: rgba(16, 185, 129, 0.14) !important;
  }
  html[data-hub-dark="true"] [class*="border-emerald-200"] {
    border-color: rgba(52, 211, 153, 0.28) !important;
  }
  html[data-hub-dark="true"] [class*="text-emerald-600"],
  html[data-hub-dark="true"] [class*="text-emerald-700"],
  html[data-hub-dark="true"] [class*="text-emerald-800"] {
    color: #34d399 !important;
  }
  html[data-hub-dark="true"] [class*="bg-amber-50"] {
    background-color: rgba(245, 158, 11, 0.14) !important;
  }
  html[data-hub-dark="true"] [class*="border-amber-200"] {
    border-color: rgba(251, 191, 36, 0.28) !important;
  }
  html[data-hub-dark="true"] [class*="text-amber-600"],
  html[data-hub-dark="true"] [class*="text-amber-800"] {
    color: #fbbf24 !important;
  }
  html[data-hub-dark="true"] [class*="bg-indigo-50"] {
    background-color: rgba(99, 102, 241, 0.16) !important;
  }
  html[data-hub-dark="true"] [class*="border-indigo-200"] {
    border-color: rgba(129, 140, 248, 0.3) !important;
  }
  html[data-hub-dark="true"] [class*="text-indigo-600"],
  html[data-hub-dark="true"] [class*="text-indigo-700"],
  html[data-hub-dark="true"] [class*="text-indigo-800"] {
    color: #818cf8 !important;
  }
  html[data-hub-dark="true"] [class*="bg-rose-50"] {
    background-color: rgba(244, 63, 94, 0.14) !important;
  }
  html[data-hub-dark="true"] [class*="text-rose-600"] {
    color: #fb7185 !important;
  }
`;

/**
 * Slayd iframe konteyneri:
 * 1) Ichki skrollbar chiqmasligi uchun balandlikni joriy slaydga avtomatik moslaydi.
 * 2) Tepa/pastdagi ortiqcha bo'sh oq joyni olib tashlaydi.
 * 3) Sahifa Dark Mode'da bo'lsa, slaydni ham uyg'un Dark Mode'ga o'tkazadi.
 */
export default function SlideFrame({ title, src, srcDoc }: SlideFrameProps) {
  const iframeRef = useRef<HTMLIFrameElement>(null);
  const cleanupRef = useRef<(() => void) | null>(null);
  const [height, setHeight] = useState<number>(520);
  const [loading, setLoading] = useState<boolean>(false);

  useEffect(() => {
    setLoading(true);
  }, [src, srcDoc]);

  const syncTheme = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc?.documentElement) return;
    const isDark = document.documentElement.classList.contains("dark");
    doc.documentElement.setAttribute("data-hub-dark", isDark ? "true" : "false");
  }, []);

  const syncSize = useCallback(() => {
    const doc = iframeRef.current?.contentDocument;
    if (!doc?.body) return;

    const main = doc.querySelector("main") as HTMLElement | null;
    const header = main?.querySelector("header") as HTMLElement | null;
    const footer = main?.querySelector("footer") as HTMLElement | null;
    const viewport = doc.getElementById("carousel-viewport");
    const track = doc.getElementById("carousel-track");

    if (main && viewport && track && track.children.length > 0) {
      const m = track.style.transform.match(/-?(\d+(?:\.\d+)?)%/);
      const idx = m ? Math.round(parseFloat(m[1]) / 100) : 0;
      const activeSlide = (track.children[idx] ?? track.children[0]) as HTMLElement;
      const slideH = activeSlide.scrollHeight;
      viewport.style.height = `${slideH}px`;
      const total = (header?.offsetHeight ?? 0) + slideH + (footer?.offsetHeight ?? 0);
      if (total > 200) setHeight(total);
      return;
    }

    const fallbackH = main ? main.scrollHeight : doc.body.scrollHeight;
    if (fallbackH > 200) setHeight(fallbackH);
  }, []);

  const handleLoad = useCallback(() => {
    cleanupRef.current?.();
    const doc = iframeRef.current?.contentDocument;
    if (!doc?.head || !doc.body) return;

    if (!doc.getElementById("hub-embed-style")) {
      const style = doc.createElement("style");
      style.id = "hub-embed-style";
      style.textContent = EMBED_CSS;
      doc.head.appendChild(style);
    }

    syncTheme();

    // Har doim prezentatsiyani 1-slayddan (1 / N) boshlash (masalan, oxirgi slaydda saqlanib qolgan bo'lsa ham)
    const firstDot = doc.querySelector("#dots-container button") as HTMLElement | null;
    if (firstDot) {
      firstDot.click();
    } else {
      const restartBtn = doc.getElementById("restart-carousel-btn");
      restartBtn?.click();
    }

    syncSize();
    setLoading(false);

    // Tailwind Play CDN CSS yaratib bo'lishi uchun qayta o'lchash
    const t1 = setTimeout(syncSize, 120);
    const t2 = setTimeout(syncSize, 400);
    const t3 = setTimeout(syncSize, 900);

    const track = doc.getElementById("carousel-track");
    const trackObs = track ? new MutationObserver(() => syncSize()) : null;
    trackObs?.observe(track!, { attributes: true, attributeFilter: ["style"] });

    const resizeObs = new ResizeObserver(() => syncSize());
    resizeObs.observe(doc.body);

    const onResize = () => syncSize();
    window.addEventListener("resize", onResize);

    cleanupRef.current = () => {
      clearTimeout(t1);
      clearTimeout(t2);
      clearTimeout(t3);
      trackObs?.disconnect();
      resizeObs.disconnect();
      window.removeEventListener("resize", onResize);
    };
  }, [syncSize, syncTheme]);

  // Asosiy sahifada Dark/Light tugmasi bosilganda iframe'ni ham darhol yangilash
  useEffect(() => {
    const rootObs = new MutationObserver(() => syncTheme());
    rootObs.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ["class"],
    });
    return () => {
      rootObs.disconnect();
      cleanupRef.current?.();
    };
  }, [syncTheme]);

  return (
    <div className="bg-background/40 transition-colors">
      <iframe
        ref={iframeRef}
        src={src}
        srcDoc={srcDoc}
        title={title}
        onLoad={handleLoad}
        scrolling="no"
        style={{ height: `${height}px` }}
        className={`block w-full border-0 transition-[height,opacity] duration-200 ease-out ${
          loading ? "opacity-75" : "opacity-100"
        }`}
      />
    </div>
  );
}
