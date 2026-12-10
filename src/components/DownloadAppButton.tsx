"use client";

import React, { useState, useEffect } from "react";

export default function DownloadAppButton() {
  const [dismissed, setDismissed] = useState(false);
  const [isAppMode, setIsAppMode] = useState(false);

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
    <div className="fixed bottom-20 left-3 z-[999] flex items-center gap-1 rounded-full border border-white/25 bg-[#8D153A] p-1.5 pr-2.5 text-white shadow-xl shadow-black/25 transition-all duration-300 hover:scale-105 md:bottom-4">
      <a
        href="/downloads/govguide-sl.apk"
        download="GovGuide-SL.apk"
        className="group flex items-center gap-2 pl-1.5 pr-1 text-xs font-medium"
      >
        <span className="relative flex h-6 w-6 items-center justify-center rounded-full bg-white/15">
          <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-amber-300/75 opacity-75"></span>
          <svg
            xmlns="http://w3.org"
            className="relative h-3.5 w-3.5 text-amber-300 transition-transform duration-300 group-hover:translate-y-0.5"
            viewBox="0 0 24 24"
            fill="currentColor"
          >
            <path d="M17.523 15.3414C16.968 15.3414 16.517 14.8904 16.517 14.3354C16.517 13.7804 16.968 13.3294 17.523 13.3294C18.078 13.3294 18.529 13.7804 18.529 14.3354C18.529 14.8904 18.078 15.3414 17.523 15.3414ZM6.477 15.3414C5.922 15.3414 5.471 14.8904 5.471 14.3354C5.471 13.7804 5.922 13.3294 6.477 13.3294C7.032 13.3294 7.483 13.7804 7.483 14.3354C7.483 14.8904 7.032 15.3414 6.477 15.3414ZM17.882 9.2934L19.893 5.8104C20.005 5.6164 19.939 5.3684 19.745 5.2564C19.551 5.1444 19.303 5.2104 19.191 5.4044L17.155 8.9304C15.641 8.2394 13.882 7.8484 12 7.8484C10.118 7.8484 8.359 8.2394 6.845 8.9304L4.809 5.4044C4.697 5.2104 4.449 5.1444 4.255 5.2564C4.061 5.3684 3.995 5.6164 4.107 5.8104L6.118 9.2934C2.681 11.1614 0.354 14.6654 0 18.7844H24C23.646 14.6654 21.319 11.1614 17.882 9.2934Z" />
          </svg>
        </span>
        <span className="text-xs font-semibold tracking-tight">
          Get Android App
        </span>
      </a>

      <button
        onClick={() => setDismissed(true)}
        aria-label="Hide download button"
        className="flex h-5 w-5 items-center justify-center rounded-full bg-black/25 text-[10px] text-white/80 hover:bg-black/45 hover:text-white"
      >
        ✕
      </button>
    </div>
  );
}
