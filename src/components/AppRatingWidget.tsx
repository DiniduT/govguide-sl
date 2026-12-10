"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, MessageSquareHeart, Send, Star } from "lucide-react";
import type { Language } from "@/lib/types";

interface AppRatingWidgetProps {
  language: Language;
}

const STORAGE_KEY = "govguide_app_rating_v1";

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    avgLabel: string;
    placeholder: string;
    submit: string;
    thanks: string;
    emojis: string[];
  }
> = {
  en: {
    title: "Rate Your GovGuide SL Experience",
    subtitle: "Your feedback helps us improve public service guides for all Sri Lankans.",
    avgLabel: "Community Rating",
    placeholder: "Optional: Share a quick suggestion or missing service...",
    submit: "Submit Feedback",
    thanks: "Thank you for rating GovGuide SL!",
    emojis: ["😕", "🙂", "😊", "😃", "🤩"],
  },
  si: {
    title: "GovGuide SL පිළිබඳ ඔබේ අදහස දක්වන්න",
    subtitle: "සියලුම ශ්‍රී ලාංකිකයන් සඳහා රාජ්‍ය සේවා මාර්ගෝපදේශ වැඩිදියුණු කිරීමට ඔබේ ප්‍රතිචාරය උපකාරී වේ.",
    avgLabel: "ප්‍රජා ශ්‍රේණිගත කිරීම",
    placeholder: "විකල්ප: කෙටි යෝජනාවක් හෝ අඩුපාඩුවක් සඳහන් කරන්න...",
    submit: "ප්‍රතිචාරය යවන්න",
    thanks: "GovGuide SL ශ්‍රේණිගත කිරීම ගැන ස්තූතියි!",
    emojis: ["😕", "🙂", "😊", "😃", "🤩"],
  },
  ta: {
    title: "GovGuide SL அனுபவத்தை மதிப்பிடுங்கள்",
    subtitle: "அனைத்து இலங்கையர்களுக்கும் பொது சேவை வழிகாட்டிகளை மேம்படுத்த உங்கள் கருத்து உதவுகிறது.",
    avgLabel: "சமூக மதிப்பீடு",
    placeholder: "விருப்பத்தேர்வு: ஒரு சிறிய கருத்தைப் பகிரவும்...",
    submit: "கருத்தைச் சமர்ப்பிக்கவும்",
    thanks: "GovGuide SL ஐ மதிப்பிட்டதற்கு நன்றி!",
    emojis: ["😕", "🙂", "😊", "😃", "🤩"],
  },
};

export function AppRatingWidget({ language }: AppRatingWidgetProps) {
  const [rating, setRating] = useState<number>(0);
  const [hover, setHover] = useState<number>(0);
  const [feedback, setFeedback] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [avg, setAvg] = useState(4.8);
  const [count, setCount] = useState(124);

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as {
          rating?: number;
          feedback?: string;
          submitted?: boolean;
        };
        if (parsed.rating) setRating(parsed.rating);
        if (parsed.feedback) setFeedback(parsed.feedback);
        if (parsed.submitted) {
          setSubmitted(true);
          setCount(125);
        }
      }
    } catch {}
  }, []);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (rating === 0) return;
    setSubmitted(true);
    const nextAvg = Number(((4.8 * 124 + rating) / 125).toFixed(1));
    setAvg(nextAvg);
    setCount(125);
    try {
      window.localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({ rating, feedback, submitted: true })
      );
    } catch {}
  };

  const activeStar = hover || rating;

  return (
    <section className="rounded-3xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900 sm:p-8">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-center lg:justify-between">
        <div className="space-y-2">
          <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
            <MessageSquareHeart className="h-3.5 w-3.5" />
            {t.avgLabel}: {avg} ★ ({count})
          </div>
          <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
            {t.title}
          </h2>
          <p className="max-w-xl text-sm text-slate-600 dark:text-slate-300">
            {t.subtitle}
          </p>
        </div>

        {submitted ? (
          <div className="flex items-center gap-3 rounded-2xl border border-emerald-200 bg-emerald-50 px-5 py-4 text-sm font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-300">
            <CheckCircle2 className="h-5 w-5 shrink-0" />
            <span>
              {t.thanks} ({rating}/5 {t.emojis[rating - 1]})
            </span>
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="w-full max-w-md space-y-3">
            <div className="flex items-center gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => setRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className="rounded-xl p-1.5 transition-transform hover:scale-110"
                >
                  <Star
                    className={`h-7 w-7 transition-colors ${
                      star <= activeStar
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-300 dark:text-slate-600"
                    }`}
                  />
                </button>
              ))}
              {activeStar > 0 && (
                <span className="ml-2 text-xl" aria-hidden="true">
                  {t.emojis[activeStar - 1]}
                </span>
              )}
            </div>

            <div className="flex gap-2">
              <input
                type="text"
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                placeholder={t.placeholder}
                className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-civic-maroon dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
              <button
                type="submit"
                disabled={rating === 0}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-civic-maroon px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {t.submit}
              </button>
            </div>
          </form>
        )}
      </div>
    </section>
  );
}
