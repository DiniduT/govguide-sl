"use client";

export default function GlobalError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <html lang="en">
      <body className="flex min-h-screen items-center justify-center bg-[#FAF9F6] p-4 text-zinc-900">
        <div className="w-full max-w-md rounded-3xl border border-stone-200 bg-white p-6 text-center shadow-lg">
          <h2 className="text-lg font-bold">GovGuide SL — Recovery Mode</h2>
          <p className="mt-2 text-xs leading-relaxed text-zinc-600">
            A temporary error occurred. Tap below to reload the latest version.
            <br />
            කරුණාකර නැවත පූරණය කරන්න • மீண்டும் ஏற்றவும்
          </p>
          <div className="mt-5 flex items-center justify-center gap-2.5">
            <button
              type="button"
              onClick={() => reset()}
              className="rounded-xl border border-stone-200 bg-stone-50 px-4 py-2 text-xs font-bold text-zinc-800"
            >
              Retry
            </button>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="rounded-xl bg-[#8D153A] px-4 py-2 text-xs font-bold text-white"
            >
              Reload App
            </button>
          </div>
        </div>
      </body>
    </html>
  );
}
