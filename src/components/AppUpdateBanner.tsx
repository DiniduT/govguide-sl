"use client";

import { useEffect, useRef, useState } from "react";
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
  const [dismissed, setDismissed] = useState(false);
  const [reloading, setReloading] = useState(false);
  const initialVersionRef = useRef<string | null>(null);
  const swReadyRef = useRef(false);

  useEffect(() => {
    let active = true;

    async function checkVersion() {
      try {
        const res = await fetch(`/api/version?t=${Date.now()}`, {
          cache: "no-store",
        });
        if (!res.ok) return;
        const data = (await res.json()) as { version?: string };
        if (!data.version || !active) return;

        if (initialVersionRef.current === null) {
          initialVersionRef.current = data.version;
        } else if (initialVersionRef.current !== data.version) {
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
    }, 3 * 60 * 1000);

    const onVisibility = () => {
      if (document.visibilityState === "visible") {
        void checkVersion();
      }
    };
    document.addEventListener("visibilitychange", onVisibility);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker
        .register("/sw.js")
        .then((reg) => {
          if (!active) return;
          reg.addEventListener("updatefound", () => {
            const newWorker = reg.installing;
            if (!newWorker) return;
            newWorker.addEventListener("statechange", () => {
              if (
                newWorker.state === "installed" &&
                navigator.serviceWorker.controller
              ) {
                setUpdateReady(true);
                setDismissed(false);
              }
            });
          });
        })
        .catch(() => {});

      const onControllerChange = () => {
        if (!swReadyRef.current) {
          swReadyRef.current = true;
          return;
        }
        setUpdateReady(true);
        setDismissed(false);
      };
      navigator.serviceWorker.addEventListener(
        "controllerchange",
        onControllerChange
      );

      return () => {
        active = false;
        window.clearInterval(intervalId);
        document.removeEventListener("visibilitychange", onVisibility);
        navigator.serviceWorker.removeEventListener(
          "controllerchange",
          onControllerChange
        );
      };
    }

    return () => {
      active = false;
      window.clearInterval(intervalId);
      document.removeEventListener("visibilitychange", onVisibility);
    };
  }, []);

  async function handleUpdateNow() {
    setReloading(true);
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
      if ("serviceWorker" in navigator) {
        const reg = await navigator.serviceWorker.getRegistration();
        await reg?.update().catch(() => {});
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
      className="fixed bottom-20 left-1/2 z-50 w-[calc(100%-1.5rem)] max-w-md -translate-x-1/2 animate-sheet-up sm:bottom-6"
    >
      <div className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/90 bg-white/95 p-3.5 shadow-[0_12px_36px_-6px_rgba(15,23,42,0.2)] backdrop-blur-md dark:border-amber-500/30 dark:bg-[#131A2A]/95 dark:shadow-2xl">
        <div className="flex min-w-0 items-center gap-2.5">
          <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-[#8D153A]/10 text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="text-xs font-semibold leading-snug text-zinc-900 dark:text-zinc-100">
            {t.message}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <button
            type="button"
            disabled={reloading}
            onClick={() => void handleUpdateNow()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8D153A] px-3 py-2 text-xs font-bold text-white shadow-xs transition hover:bg-[#6B0F2B] active:scale-[0.97] disabled:opacity-60 dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${reloading ? "animate-spin" : ""}`} />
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
