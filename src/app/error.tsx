"use client";

import { useEffect } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    console.error("App route error:", error);
  }, [error]);

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 dark:bg-[#090D16]">
      <div className="w-full max-w-md rounded-3xl border border-stone-200/80 bg-white p-6 text-center shadow-lg dark:border-slate-800 dark:bg-[#131A2A]">
        <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-2xl bg-rose-100 text-[#8D153A] dark:bg-rose-950/60 dark:text-rose-300">
          <AlertTriangle className="h-6 w-6" />
        </div>
        <h2 className="mt-4 text-lg font-bold text-zinc-900 dark:text-zinc-100">
          Connection or Rendering Error
        </h2>
        <p className="mt-2 text-xs leading-relaxed text-zinc-600 dark:text-zinc-400">
          Please tap below to reload GovGuide SL cleanly.
          <br />
          කරුණාකර නැවත උත්සාහ කරන්න • தயவுசெய்து மீண்டும் ஏற்றவும்
        </p>
        <div className="mt-5 flex items-center justify-center gap-2.5">
          <button
            type="button"
            onClick={() => reset()}
            className="inline-flex items-center gap-1.5 rounded-xl border border-stone-200 bg-stone-50 px-4 py-2.5 text-xs font-bold text-zinc-800 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-zinc-100"
          >
            Try Again
          </button>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="inline-flex items-center gap-1.5 rounded-xl bg-[#8D153A] px-4 py-2.5 text-xs font-bold text-white shadow-sm transition hover:bg-[#6B0F2B] dark:bg-amber-500 dark:text-slate-950"
          >
            <RefreshCw className="h-3.5 w-3.5" />
            <span>Reload App</span>
          </button>
        </div>
      </div>
    </div>
  );
}
