"use client";

import React, { useState, useEffect } from "react";

export default function DownloadAppButton() {
  const [dismissed, setDismissed] = useState(false);
  const [isAppMode, setIsAppMode] = useState(true);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as unknown as { standalone?: boolean }).standalone ===
        true ||
      document.referrer.includes("android-app://");

    setIsAppMode(standalone);

    if ("serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", () => {
        window.location.reload();
      });
    }
  }, []);

  if (isAppMode || dismissed) return null;

  return (
    <div className="fixed bottom-3 left-3 z-30 flex items-center gap-1 rounded-full border border-white/20 bg-[#8D153A]/95 p-1 pr-2 text-white shadow-md backdrop-blur-md transition-all duration-300 hover:scale-105 hover:bg-[#8D153A]">
      <a
        href="/downloads/govguide-sl.apk"
        download="GovGuide-SL.apk"
        className="group flex items-center gap-2 pl-2 pr-1 py-0.5 text-xs font-medium"
      >
        <span className="relative flex h-5 w-5 items-center justify-center rounded-full bg-white/15">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300/60 opacity-75"></span>
          <svg
            xmlns="http://w3.org"
            className="relative h-3 w-3 text-amber-300 transition-transform duration-300 group-hover:translate-y-0.5"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17.523 15.3414C16.968 15.3414 16.517 14.8904 16.517 14.3354C16.517 13.7804 16.968 13.3294 17.523 13.3294C18.078 13.3294 18.529 13.7804 18.529 14.3354C18.529 14.8904 18.078 15.3414 17.523 15.3414ZM6.477 15.3414C5.922 15.3414 5.471 14.8904 5.471 14.3354C5.471 13.7804 5.922 13.3294 6.477 13.3294C7.032 13.3294 7.483 13.7804 7.483 14.3354C7.483 14.8904 7.032 15.3414 6.477 15.3414ZM17.882 9.2934L19.893 5.8104C20.005 5.6164 19.939 5.3684 19.745 5.2564C19.551 5.1444 19.303 5.2104 19.191 5.4044L17.155 8.9304C15.641 8.2394 13.882 7.8484 12 7.8484C10.118 7.8484 8.359 8.2394 6.845 8.9304L4.809 5.4044C4.697 5.2104 4.449 5.1444 4.255 5.2564C4.061 5.3684 3.995 5.6164 4.107 5.8104L6.118 9.2934C2.681 11.1614 0.354 14.6654 0 18.7844H24C23.646 14.6654 21.319 11.1614 17.882 9.2934Z" />
          </svg>
        </span>
        <span className="text-[11px] font-semibold tracking-tight">
          Android App
        </span>
      </a>

      <button
        onClick={() => setDismissed(true)}
        aria-label="Hide download button"
        className="flex h-4 w-4 items-center justify-center rounded-full bg-black/25 text-[9px] text-white/80 hover:bg-black/45 hover:text-white"
      >
        ✕
      </button>
    </div>
  );
}
