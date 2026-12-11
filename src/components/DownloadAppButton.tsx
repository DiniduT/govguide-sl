"use client";

import React, { useEffect, useState } from "react";
import { Download, Smartphone, X } from "lucide-react";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

export default function DownloadAppButton() {
  const [isAppMode, setIsAppMode] = useState(false);
  const [deferredPrompt, setDeferredPrompt] =
    useState<BeforeInstallPromptEvent | null>(null);
  const [showInstructions, setShowInstructions] = useState(false);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true ||
      document.referrer.includes("android-app://");

    setIsAppMode(standalone);

    const onBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e as BeforeInstallPromptEvent);
    };

    const onAppInstalled = () => {
      setDeferredPrompt(null);
      setIsAppMode(true);
      setShowInstructions(false);
    };

    window.addEventListener("beforeinstallprompt", onBeforeInstallPrompt);
    window.addEventListener("appinstalled", onAppInstalled);

    return () => {
      window.removeEventListener("beforeinstallprompt", onBeforeInstallPrompt);
      window.removeEventListener("appinstalled", onAppInstalled);
    };
  }, []);

  if (isAppMode) return null;

  async function handleInstallClick() {
    if (deferredPrompt) {
      try {
        await deferredPrompt.prompt();
        await deferredPrompt.userChoice;
      } catch {
        setShowInstructions(true);
      } finally {
        setDeferredPrompt(null);
      }
      return;
    }
    setShowInstructions(true);
  }

  return (
    <>
      <button
        type="button"
        onClick={() => void handleInstallClick()}
        className="group inline-flex shrink-0 whitespace-nowrap items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8D153A] to-[#b31b4a] px-2.5 py-1 text-[11px] sm:text-xs font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow active:scale-95"
      >
        <span className="relative flex h-1.5 w-1.5">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300 opacity-75" />
          <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-amber-300" />
        </span>
        <Download className="h-3 w-3 text-amber-200 transition-transform duration-200 group-hover:translate-y-0.5" />
        <span>Get App</span>
      </button>

      {showInstructions && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/55 p-3 backdrop-blur-[2px] sm:items-center sm:p-4 animate-fade-in"
          onClick={() => setShowInstructions(false)}
          role="dialog"
          aria-modal="true"
        >
          <div
            className="w-full max-w-sm rounded-3xl border border-stone-200/80 bg-white p-5 shadow-2xl animate-sheet-up dark:border-slate-800 dark:bg-[#131A2A]"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-[#8D153A]/10 text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
                  <Smartphone className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-zinc-900 dark:text-zinc-100">
                    Install GovGuide App
                  </h3>
                  <p className="text-[11px] text-zinc-500 dark:text-zinc-400">
                    Quick &amp; lightweight home screen app
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setShowInstructions(false)}
                className="rounded-xl p-1.5 text-zinc-400 hover:bg-stone-100 hover:text-zinc-700 dark:hover:bg-slate-800 dark:hover:text-zinc-200"
                aria-label="Close"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 text-xs leading-relaxed text-zinc-700 dark:border-slate-800 dark:bg-slate-900/70 dark:text-zinc-300">
              Tap your browser menu <strong>⋮</strong> (or Share{" "}
              <strong>⎙</strong> on iOS Safari) →{" "}
              <strong>Install App / Add to Home Screen</strong>.
            </div>

            <button
              type="button"
              onClick={() => setShowInstructions(false)}
              className="mt-4 w-full rounded-xl bg-[#8D153A] py-2.5 text-xs font-bold text-white transition hover:bg-[#6B0F2B] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              Got it
            </button>
          </div>
        </div>
      )}
    </>
  );
}
