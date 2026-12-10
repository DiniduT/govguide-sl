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
        className="h-9 w-[68px] rounded-full border border-slate-300 bg-slate-100 dark:border-slate-700 dark:bg-slate-800"
        aria-hidden="true"
      />
    );
  }

  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={isDark ? "Switch to light mode" : "Switch to dark mode"}
      title={isDark ? "Switch to Light Mode" : "Switch to Dark Mode"}
      className="group relative inline-flex h-9 w-[68px] shrink-0 items-center justify-between rounded-full border border-slate-300 bg-slate-100 p-1 shadow-sm transition-all duration-300 hover:border-civic-maroon/60 dark:border-slate-700 dark:bg-slate-800 dark:hover:border-amber-400/60"
    >
      <Sun
        className={`ml-1 h-3.5 w-3.5 transition-opacity duration-200 ${
          isDark ? "text-slate-500 opacity-50" : "text-amber-500 opacity-0"
        }`}
      />
      <Moon
        className={`mr-1 h-3.5 w-3.5 transition-opacity duration-200 ${
          isDark ? "text-amber-300 opacity-0" : "text-slate-500 opacity-60"
        }`}
      />
      <span
        className={`absolute left-1 flex h-7 w-7 items-center justify-center rounded-full shadow-md transition-transform duration-300 ease-out ${
          isDark
            ? "translate-x-8 bg-slate-950 text-amber-300 ring-1 ring-amber-400/40"
            : "translate-x-0 bg-white text-amber-500 ring-1 ring-slate-200"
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
