"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

interface ThemeToggleProps {
  lightLabel?: string;
  darkLabel?: string;
  switchToLight?: string;
  switchToDark?: string;
}

/**
 * Dark / Light mavzu almashtirgich.
 * Tanlov localStorage'da saqlanadi; boshlang'ich mavzu layout.tsx dagi skript orqali qo'llanadi.
 */
export default function ThemeToggle({
  lightLabel = "Light mode",
  darkLabel = "Dark mode",
  switchToLight = "Yorug' rejimga o'tish",
  switchToDark = "Qorong'i rejimga o'tish",
}: ThemeToggleProps) {
  // null = hali aniqlanmagan (hydration mos kelmasligining oldini olish uchun)
  const [isDark, setIsDark] = useState<boolean | null>(null);

  useEffect(() => {
    setIsDark(document.documentElement.classList.contains("dark"));
  }, []);

  const toggle = () => {
    const next = !isDark;
    document.documentElement.classList.toggle("dark", next);
    try {
      localStorage.setItem("theme", next ? "dark" : "light");
    } catch {
      /* private rejimda localStorage bo'lmasligi mumkin */
    }
    setIsDark(next);
  };

  return (
    <button
      type="button"
      onClick={toggle}
      aria-label={isDark ? switchToLight : switchToDark}
      title={isDark ? lightLabel : darkLabel}
      className="flex size-10 items-center justify-center rounded-full border border-zinc-200 bg-white/90 text-zinc-900 shadow-sm backdrop-blur transition-all duration-200 hover:border-zinc-400 active:scale-90 dark:border-zinc-700 dark:bg-zinc-900/95 dark:text-amber-300 dark:hover:border-zinc-500 dark:hover:bg-zinc-800"
    >
      {isDark === null ? (
        <span className="size-[18px]" />
      ) : isDark ? (
        <Sun className="size-[18px]" aria-hidden="true" />
      ) : (
        <Moon className="size-[18px]" aria-hidden="true" />
      )}
    </button>
  );
}
