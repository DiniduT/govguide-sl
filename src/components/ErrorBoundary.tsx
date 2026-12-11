"use client";

import React from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  ErrorBoundaryState
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  componentDidCatch(error: Error) {
    console.error("GovGuide SL ErrorBoundary caught:", error);
  }

  handleReload = async () => {
    try {
      if ("caches" in window) {
        const keys = await caches.keys();
        await Promise.all(keys.map((k) => caches.delete(k)));
      }
    } catch {}
    window.location.reload();
  };

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 dark:bg-[#090D16]">
          <div className="w-full max-w-md rounded-3xl border border-stone-200/80 bg-white p-6 text-center shadow-lg dark:border-slate-800 dark:bg-[#131A2A]">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-[#8D153A] dark:bg-rose-950/60 dark:text-rose-300">
              <AlertTriangle className="h-6 w-6" />
            </div>
            <h2 className="mt-4 text-lg font-bold text-zinc-900 dark:text-zinc-100">
              Something went wrong
            </h2>
            <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
              A temporary network or rendering issue occurred. Please reload the
              app to continue.
              <br />
              තාවකාලික දෝෂයක් ඇති විය. කරුණාකර යෙදුම නැවත පූරණය කරන්න.
              <br />
              தற்காலிக பிழை ஏற்பட்டது. தொடர செயலியை மீண்டும் ஏற்றவும்.
            </p>
            <button
              type="button"
              onClick={() => void this.handleReload()}
              className="mt-5 inline-flex items-center justify-center gap-2 rounded-xl bg-[#8D153A] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#6B0F2B] active:scale-[0.97] dark:bg-amber-500 dark:text-slate-950 dark:hover:bg-amber-400"
            >
              <RefreshCw className="h-4 w-4" />
              <span>Reload App</span>
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
