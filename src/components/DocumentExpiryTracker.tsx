"use client";

import { useEffect, useState } from "react";
import {
  AlertTriangle,
  Bell,
  BellRing,
  CalendarPlus,
  CheckCircle2,
  Plus,
  Trash2,
} from "lucide-react";
import type { Language } from "@/lib/types";

interface TrackedDoc {
  id: string;
  type: "Passport" | "Driving License" | "Revenue License" | "Other";
  label: string;
  expiryDate: string;
}

const EXPIRY_STORAGE_KEY = "govguide_doc_expiry_v1";

async function triggerSystemNotification(title: string, body: string) {
  if (typeof window === "undefined" || !("Notification" in window)) return false;
  if (Notification.permission !== "granted") return false;

  try {
    if ("serviceWorker" in navigator) {
      const reg = await navigator.serviceWorker.ready;
      if (reg && "showNotification" in reg) {
        await reg.showNotification(title, {
          body,
          icon: "/app-icon-192.png",
          badge: "/app-icon-192.png",
          tag: "govguide-expiry-alert",
        });
        return true;
      }
    }
  } catch {}

  try {
    new Notification(title, {
      body,
      icon: "/app-icon-192.png",
    });
    return true;
  } catch {
    return false;
  }
}

function openGoogleCalendarEvent(item: TrackedDoc) {
  const dateCompact = item.expiryDate.replace(/-/g, "");
  const title = `Renew ${item.type}${
    item.label !== item.type ? ` (${item.label})` : ""
  } - GovGuide`;
  const details = `Reminder from GovGuide (govguide.app): Your ${item.type} (${item.label}) expires on ${item.expiryDate}. Check renewal documents and fees on GovGuide.`;

  const params = new URLSearchParams({
    action: "TEMPLATE",
    text: title,
    dates: `${dateCompact}/${dateCompact}`,
    details,
  });

  const baseUrl = [
    "https://",
    "calendar.",
    "google.",
    "com/calendar/render?",
  ].join("");
  window.open(baseUrl + params.toString(), "_blank", "noopener,noreferrer");
}

export function DocumentExpiryTracker({ language }: { language: Language }) {
  const [trackedDocs, setTrackedDocs] = useState<TrackedDoc[]>([]);
  const [docType, setDocType] = useState<TrackedDoc["type"]>("Revenue License");
  const [docLabel, setDocLabel] = useState("");
  const [docExpiry, setDocExpiry] = useState("");
  const [notifStatus, setNotifStatus] = useState<
    "default" | "granted" | "denied" | "unsupported"
  >("default");
  const [statusBanner, setStatusBanner] = useState<string>("");

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(EXPIRY_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved) as TrackedDoc[];
        setTrackedDocs(parsed);

        if (
          typeof window !== "undefined" &&
          "Notification" in window &&
          Notification.permission === "granted"
        ) {
          const urgent = parsed.filter((d) => {
            const days = Math.ceil(
              (new Date(d.expiryDate).getTime() - Date.now()) /
                (1000 * 60 * 60 * 24)
            );
            return days <= 30;
          });
          if (urgent.length > 0) {
            const first = urgent[0];
            void triggerSystemNotification(
              "GovGuide Document Renewal Alert",
              `${first.type} (${first.label}) expires on ${first.expiryDate}.`
            );
          }
        }
      }
    } catch {}

    if (typeof window === "undefined" || !("Notification" in window)) {
      setNotifStatus("unsupported");
    } else {
      setNotifStatus(Notification.permission);
    }
  }, []);

  function saveDocsList(next: TrackedDoc[]) {
    setTrackedDocs(next);
    try {
      window.localStorage.setItem(EXPIRY_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  async function requestBrowserNotifications() {
    if (typeof window === "undefined" || !("Notification" in window)) {
      setStatusBanner("Your browser does not support push notifications.");
      return;
    }

    const perm = await Notification.requestPermission();
    setNotifStatus(perm);

    if (perm === "granted") {
      const ok = await triggerSystemNotification(
        "GovGuide Reminders Enabled",
        "You will get alerts when any saved document is within 30 days of expiry."
      );
      setStatusBanner(
        ok
          ? "Alerts enabled! If you don't see a popup, check Windows 'Do Not Disturb' or use the Calendar button below."
          : "Permission granted! Use the Calendar button below for guaranteed phone alarms."
      );
    } else if (perm === "denied") {
      setStatusBanner(
        "Notifications are blocked in browser site settings (click the lock/tune icon next to govguide.app in the address bar to allow)."
      );
    }
  }

  function handleAddExpiryDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!docExpiry) return;
    const item: TrackedDoc = {
      id: `exp-${Date.now()}`,
      type: docType,
      label: docLabel.trim() || docType,
      expiryDate: docExpiry,
    };
    saveDocsList([item, ...trackedDocs]);

    const daysLeft = Math.ceil(
      (new Date(item.expiryDate).getTime() - Date.now()) / (1000 * 60 * 60 * 24)
    );
    if (daysLeft <= 30 && notifStatus === "granted") {
      void triggerSystemNotification(
        "GovGuide Document Renewal Alert",
        `${item.type} (${item.label}) expires in ${daysLeft} days (${item.expiryDate}).`
      );
    }

    setDocLabel("");
    setDocExpiry("");
  }

  return (
    <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
      <div className="flex items-start justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-rose-50 text-[#8D153A] dark:bg-rose-950/60 dark:text-rose-300">
            <BellRing className="h-5 w-5" />
          </div>
          <div>
            <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
              {language === "si"
                ? "ලේඛන කල් ඉකුත් වීමේ සිහිකැඳවීම (Expiry Tracker)"
                : language === "ta"
                  ? "ஆவண காலாவதி நினைவூட்டல்"
                  : "Personal Document Expiry Tracker"}
            </h3>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">
              {language === "si"
                ? "Google Calendar alarm සහ Browser Notification සමඟ දිනයන් සුරකින්න"
                : language === "ta"
                  ? "Google Calendar மற்றும் உலாவி அறிவிப்புகளுடன் சேமிக்கவும்"
                  : "Save expiry dates with 1-click Google Calendar & browser alerts"}
            </p>
          </div>
        </div>

        {notifStatus !== "unsupported" && (
          <button
            type="button"
            onClick={() => void requestBrowserNotifications()}
            className={`inline-flex shrink-0 items-center gap-1 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold transition ${
              notifStatus === "granted"
                ? "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                : "border-rose-200 bg-rose-50 text-[#8D153A] hover:bg-rose-100 dark:border-rose-800/60 dark:bg-rose-950/50 dark:text-rose-300"
            }`}
          >
            {notifStatus === "granted" ? (
              <>
                <CheckCircle2 className="h-3.5 w-3.5" />
                <span>
                  {language === "si" ? "Alerts සක්‍රීයයි" : "Alerts On"}
                </span>
              </>
            ) : (
              <>
                <Bell className="h-3.5 w-3.5" />
                <span>
                  {language === "si" ? "Alerts සක්‍රීය කරන්න" : "Enable Alerts"}
                </span>
              </>
            )}
          </button>
        )}
      </div>

      {statusBanner && (
        <div className="flex items-start gap-2 rounded-xl border border-amber-200 bg-amber-50 px-3 py-2 text-[11px] text-amber-900 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-200">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" />
          <span>{statusBanner}</span>
        </div>
      )}

      <form
        onSubmit={handleAddExpiryDoc}
        className="grid grid-cols-1 gap-2.5 sm:grid-cols-2"
      >
        <select
          value={docType}
          onChange={(e) => setDocType(e.target.value as TrackedDoc["type"])}
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-bold text-slate-800 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          <option value="Revenue License">
            {language === "si"
              ? "ආදායම් බලපත්‍රය"
              : language === "ta"
                ? "வருமான அனுமதிப்பத்திரம்"
                : "Revenue License"}
          </option>
          <option value="Driving License">
            {language === "si"
              ? "රියදුරු බලපත්‍රය"
              : language === "ta"
                ? "சாரதி அனுமதிப்பத்திரம்"
                : "Driving License"}
          </option>
          <option value="Passport">
            {language === "si"
              ? "විදේශ ගමන් බලපත්‍රය"
              : language === "ta"
                ? "கடவுச்சீட்டு"
                : "Passport"}
          </option>
          <option value="Other">
            {language === "si"
              ? "වෙනත් ලේඛනයක්"
              : language === "ta"
                ? "வேறு ஆவணம்"
                : "Other Document"}
          </option>
        </select>

        <input
          type="text"
          value={docLabel}
          onChange={(e) => setDocLabel(e.target.value)}
          placeholder={
            language === "si"
              ? "සටහන (උදා: වාහන අංකය)"
              : language === "ta"
                ? "குறிப்பு (எ.கா. வாகன இலக்கம்)"
                : "Note (e.g. Car WP-CAB-1234)"
          }
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs text-slate-900 placeholder:text-slate-400 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
        />

        <input
          type="date"
          required
          value={docExpiry}
          onChange={(e) => setDocExpiry(e.target.value)}
          className="h-10 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 text-xs font-semibold text-slate-900 outline-none focus:border-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        />

        <button
          type="submit"
          className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-xl bg-[#8D153A] px-4 text-xs font-bold text-white shadow-xs transition hover:opacity-95 active:scale-95 dark:bg-amber-500 dark:text-slate-950"
        >
          <Plus className="h-4 w-4" />
          <span>
            {language === "si"
              ? "සිහිකැඳවීම එක් කරන්න"
              : language === "ta"
                ? "நினைவூட்டலைச் சேர்"
                : "Add Reminder"}
          </span>
        </button>
      </form>

      {trackedDocs.length === 0 ? (
        <p className="rounded-2xl bg-slate-50 p-3.5 text-center text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
          {language === "si"
            ? "තවම කල් ඉකුත් වීමේ දිනයන් සුරැකී නැත. ඉහතින් ඔබේ බලපත්‍ර දිනය එක් කරන්න!"
            : language === "ta"
              ? "இதுவரை காலாவதி திகதிகள் சேமிக்கப்படவில்லை. மேலே உங்கள் ஆவண திகதியைச் சேர்க்கவும்!"
              : "No expiry dates saved yet. Add your Revenue License or Passport date above!"}
        </p>
      ) : (
        <div className="space-y-2 max-h-56 overflow-y-auto">
          {trackedDocs.map((item) => {
            const daysLeft = Math.ceil(
              (new Date(item.expiryDate).getTime() - Date.now()) /
                (1000 * 60 * 60 * 24)
            );
            const isExpired = daysLeft < 0;
            const isSoon = daysLeft >= 0 && daysLeft <= 30;

            return (
              <div
                key={item.id}
                className={`flex flex-wrap items-center justify-between gap-2 rounded-2xl border p-3 text-xs ${
                  isExpired
                    ? "border-rose-300 bg-rose-50 dark:border-rose-800/60 dark:bg-rose-950/35"
                    : isSoon
                      ? "border-amber-300 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/35"
                      : "border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/60"
                }`}
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    {item.type} —{" "}
                    <span className="font-medium">{item.label}</span>
                  </p>
                  <p className="text-[11px] text-slate-600 dark:text-slate-400">
                    {language === "si"
                      ? "කල් ඉකුත් වන දිනය:"
                      : language === "ta"
                        ? "காலாவதி திகதி:"
                        : "Expires:"}{" "}
                    <strong>{item.expiryDate}</strong>
                  </p>
                </div>

                <div className="flex items-center gap-1.5">
                  <span
                    className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                      isExpired
                        ? "bg-rose-600 text-white"
                        : isSoon
                          ? "bg-amber-500 text-slate-950"
                          : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                    }`}
                  >
                    {isExpired
                      ? `${Math.abs(daysLeft)}d ago`
                      : `${daysLeft} days left`}
                  </span>

                  <button
                    type="button"
                    onClick={() => openGoogleCalendarEvent(item)}
                    title="Add alarm to Google Calendar"
                    className="inline-flex items-center gap-1 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1 text-[10px] font-extrabold text-indigo-800 transition hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200"
                  >
                    <CalendarPlus className="h-3 w-3" />
                    <span>Calendar</span>
                  </button>

                  <button
                    type="button"
                    aria-label="Delete reminder"
                    onClick={() =>
                      saveDocsList(trackedDocs.filter((d) => d.id !== item.id))
                    }
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
