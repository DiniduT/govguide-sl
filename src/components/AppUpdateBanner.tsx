"use client";

import { useEffect, useState } from "react";
import { RefreshCw, Sparkles, X } from "lucide-react";
import type { Language } from "@/lib/types";

interface AppUpdateBannerProps {
  language?: Language;
}

const COPY: Record<
  Language,
  {
    message: string;
    button: string;
  }
> = {
  en: {
    message: "New update available! Tap to load the latest features.",
    button: "Update Now",
  },
  si: {
    message: "නව යාවත්කාලීනයක් ඇත! අලුත්ම විශේෂාංග ලබාගැනීමට ඔබන්න.",
    button: "යාවත්කාලීන කරන්න",
  },
  ta: {
    message: "புதிய புதுப்பிப்பு உள்ளது! புதிய அம்சங்களைப் பெற அழுத்தவும்.",
    button: "புதுப்பிக்கவும்",
  },
};

export function AppUpdateBanner({ language = "en" }: AppUpdateBannerProps) {
  const [updateReady, setUpdateReady] = useState(false);
  const [latestVersion, setLatestVersion] = useState<string | null>(null);
  const [dismissed, setDismissed] = useState(false);
  const [reloading, setReloading] = useState(false);

  useEffect(() => {
    let active = true;

    async function checkVersion() {
      try {
        const res = await fetch(`/api/version?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        const serverVersion = String(data.version || "").trim();
        if (!serverVersion || !active) return;

        const savedVersion = window.sessionStorage.getItem(
          "govguide_active_version"
        );

        if (!savedVersion) {
          window.sessionStorage.setItem(
            "govguide_active_version",
            serverVersion
          );
        } else if (savedVersion !== serverVersion) {
          setLatestVersion(serverVersion);
          setUpdateReady(true);
          setDismissed(false);
        }
      } catch {
        // Ignore transient offline errors
      }
    }

    void checkVersion();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        void checkVersion();
      }
    }, 25 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkVersion();
      }
    };
    window.addEventListener("focus", checkVersion);
    document.addEventListener("visibilitychange", onVisibility);

    return () => {
      active = false;
      window.clearInterval(intervalId);
      window.removeEventListener("focus", checkVersion);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  async function handleUpdateNow() {
    setReloading(true);
    try {
      if (latestVersion) {
        window.sessionStorage.setItem(
          "govguide_active_version",
          latestVersion
        );
      }
      if ("serviceWorker" in navigator) {
        const regs = await navigator.serviceWorker.getRegistrations();
        await Promise.all(regs.map((r) => r.unregister()));
      }
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {
      // Proceed to reload even if cache clearing fails
    }
    window.location.reload();
  }

  if (!updateReady || dismissed) return null;

  const t = COPY[language] || COPY.en;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-[4.75rem] left-3 right-3 z-[9999] mx-auto max-w-md animate-fade-up sm:bottom-6 sm:left-4 sm:right-4"
    >
      <div className="flex items-center justify-between gap-2.5 rounded-2xl border border-[#8D153A]/30 bg-white/95 p-3 shadow-[0_12px_36px_-6px_rgba(15,23,42,0.28)] backdrop-blur-md dark:border-amber-500/40 dark:bg-[#131A2A]/95 dark:shadow-2xl">
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#8D153A]/10 text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="text-[11.5px] font-semibold leading-snug text-zinc-900 dark:text-zinc-100 sm:text-xs">
            {t.message}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1">
          <button
            type="button"
            disabled={reloading}
            onClick={() => void handleUpdateNow()}
            className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-xl bg-[#8D153A] px-2.5 py-2 text-[11.5px] font-bold text-white shadow-xs transition hover:bg-[#6B0F2B] active:scale-[0.97] disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400 sm:px-3 sm:text-xs"
          >
            <RefreshCw
              className={`h-3.5 w-3.5 shrink-0 ${reloading ? "animate-spin" : ""}`}
            />
            <span>{t.button}</span>
          </button>

          <button
            type="button"
            onClick={() => setDismissed(true)}
            aria-label="Dismiss update notification"
            className="rounded-lg p-1.5 text-zinc-400 transition hover:bg-stone-100 hover:text-zinc-700 dark:hover:bg-slate-800 dark:hover:text-zinc-200"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
