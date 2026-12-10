"use client";

import { useEffect, useState } from "react";
import { Moon, Sun } from "lucide-react";

const THEME_STORAGE_KEY = "govguide-theme";

export function ThemeToggle() {
  const [isDark, setIsDark] = useState(false);
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const root = document.documentElement;
    const saved = localStorage.getItem(THEME_STORAGE_KEY);
    const prefersDark =
      typeof window !== "undefined" &&
      window.matchMedia("(prefers-color-scheme: dark)").matches;

    const shouldBeDark = saved ? saved === "dark" : prefersDark;
    root.classList.toggle("dark", shouldBeDark);
    setIsDark(shouldBeDark);
    setMounted(true);
  }, []);

  const toggleTheme = () => {
    const nextDark = !isDark;
    const root = document.documentElement;
    root.classList.toggle("dark", nextDark);
    localStorage.setItem(THEME_STORAGE_KEY, nextDark ? "dark" : "light");
    setIsDark(nextDark);
  };

  if (!mounted) {
    return (
      <div
        className="h-9 w-16 rounded-full border border-slate-200 bg-slate-100/80 dark:border-slate-700 dark:bg-slate-800/80"
        aria-hidden="true"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Light mode" : "Dark mode"}
      className="group relative inline-flex h-9 w-16 items-center rounded-full border border-slate-200/90 bg-slate-100/90 p-1 shadow-inner transition-colors duration-300 hover:border-civic-maroon/40 dark:border-slate-700 dark:bg-slate-800/90 dark:hover:border-amber-400/40"
    >
      <span
        className={`flex h-7 w-7 items-center justify-center rounded-full shadow-sm transition-all duration-300 ${
          isDark
            ? "translate-x-7 bg-slate-900 text-amber-300"
            : "translate-x-0 bg-white text-amber-500"
        }`}
      >
        {isDark ? (
          <Moon className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-12" />
        ) : (
          <Sun className="h-3.5 w-3.5 transition-transform duration-300 group-hover:rotate-45" />
        )}
      </span>
    </button>
  );
}
