"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { doc, serverTimestamp, setDoc } from "firebase/firestore";
import type { User } from "firebase/auth";
import {
  CheckCircle2,
  ChevronDown,
  LogIn,
  MessageSquareHeart,
  Send,
  Star,
} from "lucide-react";
import { db } from "@/lib/firebase";
import type { Language } from "@/lib/types";

interface AppRatingWidgetProps {
  language: Language;
  user: User | null;
  onOpenAuth: () => void;
}

interface ReviewItem {
  uid: string;
  displayName: string;
  photoURL: string | null;
  rating: number;
  comment: string;
  createdAtMs: number;
}

const RATINGS_STORAGE_KEY = "govguide_citizen_ratings_v4";

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    emptyTitle: string;
    reviewsCount: string;
    signInPrompt: string;
    signInBtn: string;
    placeholder: string;
    submit: string;
    update: string;
    saved: string;
    showMore: string;
    showLess: string;
    emojis: string[];
  }
> = {
  en: {
    title: "Citizen Ratings & Reviews",
    subtitle:
      "Public feedback from Sri Lankan citizens using GovGuide (visible to all visitors).",
    emptyTitle:
      "No ratings yet — be the first registered citizen to rate GovGuide!",
    reviewsCount: "reviews",
    signInPrompt: "Sign in with Google or Email to submit your rating and review.",
    signInBtn: "Sign In to Rate & Review",
    placeholder: "Share your experience or suggest a service (optional)...",
    submit: "Submit Review",
    update: "Update My Review",
    saved: "Your review has been published publicly for all citizens!",
    showMore: "Show More Reviews",
    showLess: "Show Less",
    emojis: ["😕", "🙂", "😊", "😃", "🤩"],
  },
  si: {
    title: "පුරවැසි ශ්‍රේණිගත කිරීම් සහ අදහස්",
    subtitle:
      "GovGuide භාවිතා කරන ශ්‍රී ලාංකික පුරවැසියන්ගේ පොදු අදහස් (සියලුම පරිශීලකයින්ට දිස්වේ).",
    emptyTitle:
      "තවමත් ශ්‍රේණිගත කිරීම් නැත — GovGuide ශ්‍රේණිගත කරන පළමු පුරවැසියා වන්න!",
    reviewsCount: "අදහස්",
    signInPrompt: "ඔබේ ශ්‍රේණිගත කිරීම සහ අදහස එක් කිරීමට පිවිසෙන්න.",
    signInBtn: "ශ්‍රේණිගත කිරීමට පිවිසෙන්න",
    placeholder: "ඔබේ අත්දැකීම හෝ යෝජනාවක් ලියන්න (විකල්ප)...",
    submit: "අදහස යවන්න",
    update: "මගේ අදහස යාවත්කාලීන කරන්න",
    saved: "ඔබේ අදහස සියලුම පුරවැසියන්ට පෙනෙන පරිදි ප්‍රසිද්ධ විය!",
    showMore: "තවත් අදහස් බලන්න",
    showLess: "අඩුවෙන් පෙන්වන්න",
    emojis: ["😕", "🙂", "😊", "😃", "🤩"],
  },
  ta: {
    title: "குடிமக்கள் மதிப்பீடுகள் & கருத்துக்கள்",
    subtitle:
      "GovGuide ஐப் பயன்படுத்தும் இலங்கை குடிமக்களின் பொதுக் கருத்துக்கள் (அனைவருக்கும் தெரியும்).",
    emptyTitle:
      "இன்னும் மதிப்பீடுகள் இல்லை — GovGuide ஐ மதிப்பிடும் முதல் குடிமகனாக இருங்கள்!",
    reviewsCount: "கருத்துக்கள்",
    signInPrompt: "உங்கள் மதிப்பீடு மற்றும் கருத்தைச் சமர்ப்பிக்க உள்நுழையவும்.",
    signInBtn: "மதிப்பிட உள்நுழையவும்",
    placeholder: "உங்கள் அனுபவம் அல்லது கருத்தைப் பகிரவும் (விருப்பத்தேர்வு)...",
    submit: "கருத்தைச் சமர்ப்பிக்கவும்",
    update: "என் கருத்தைப் புதுப்பிக்கவும்",
    saved: "உங்கள் கருத்து அனைத்து குடிமக்களுக்கும் தெரியும்படி வெளியிடப்பட்டுள்ளது!",
    showMore: "மேலும் கருத்துக்களைக் காண்க",
    showLess: "குறைவாகக் காட்டு",
    emojis: ["😕", "🙂", "😊", "😃", "🤩"],
  },
};

function readLocalRatings(): ReviewItem[] {
  if (typeof window === "undefined") return [];
  try {
    const raw = localStorage.getItem(RATINGS_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw) as ReviewItem[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeLocalRatings(items: ReviewItem[]) {
  if (typeof window === "undefined") return;
  try {
    localStorage.setItem(RATINGS_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // ignore storage quota errors
  }
}

export function AppRatingWidget({
  language,
  user,
  onOpenAuth,
}: AppRatingWidgetProps) {
  const [reviews, setReviews] = useState<ReviewItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [hover, setHover] = useState(0);
  const [comment, setComment] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedBanner, setSavedBanner] = useState(false);
  const [showAll, setShowAll] = useState(false);

  const t = COPY[language] || COPY.en;

  const loadReviews = useCallback(async () => {
    const localList = readLocalRatings();
    if (localList.length > 0) {
      setReviews(localList);
    }

    try {
      const res = await fetch(`/api/ratings?t=${Date.now()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = (await res.json()) as { reviews?: ReviewItem[] };
        const serverList = Array.isArray(data.reviews) ? data.reviews : [];

        const mergedMap = new Map<string, ReviewItem>();
        for (const item of localList) {
          mergedMap.set(item.uid, item);
        }
        for (const item of serverList) {
          const existing = mergedMap.get(item.uid);
          if (!existing || item.createdAtMs >= existing.createdAtMs) {
            mergedMap.set(item.uid, item);
          }
        }

        const merged = Array.from(mergedMap.values()).sort(
          (a, b) => b.createdAtMs - a.createdAtMs
        );
        setReviews(merged);
        writeLocalRatings(merged);
      }
    } catch {
      // keep localList if offline
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadReviews();
  }, [loadReviews]);

  useEffect(() => {
    if (!user) return;
    const existing = reviews.find((r) => r.uid === user.uid);
    if (existing) {
      setRating(existing.rating);
      setComment(existing.comment);
    }
  }, [user, reviews]);

  const { average, total } = useMemo(() => {
    if (reviews.length === 0) return { average: 0, total: 0 };
    const sum = reviews.reduce((acc, r) => acc + r.rating, 0);
    return {
      average: Number((sum / reviews.length).toFixed(1)),
      total: reviews.length,
    };
  }, [reviews]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user || rating === 0) return;

    setSaving(true);
    setSavedBanner(false);

    const payload: ReviewItem = {
      uid: user.uid,
      displayName: user.displayName || user.email?.split("@")[0] || "Citizen",
      photoURL: user.photoURL || null,
      rating,
      comment: comment.trim(),
      createdAtMs: Date.now(),
    };

    setReviews((prev) => {
      const withoutCurrent = prev.filter((r) => r.uid !== user.uid);
      const updated = [payload, ...withoutCurrent];
      writeLocalRatings(updated);
      return updated;
    });
    setSavedBanner(true);

    try {
      const idToken = await user.getIdToken();

      await fetch("/api/ratings", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${idToken}`,
        },
        body: JSON.stringify(payload),
      });

      if (db) {
        try {
          await setDoc(doc(db, "ratings", user.uid), {
            uid: payload.uid,
            displayName: payload.displayName,
            photoURL: payload.photoURL || "",
            rating: payload.rating,
            comment: payload.comment,
            createdAtMs: payload.createdAtMs,
            createdAt: serverTimestamp(),
          });
        } catch {
          // ignore if client rules are restrictive
        }
      }

      await loadReviews();
    } catch {
      // already saved locally
    } finally {
      setSaving(false);
    }
  };

  const activeStar = hover || rating;
  const hasExisting = Boolean(user && reviews.some((r) => r.uid === user.uid));
  const visibleReviews = showAll ? reviews : reviews.slice(0, 4);

  return (
    <section className="space-y-6 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none sm:p-6">
      <div className="flex flex-col gap-6 lg:flex-row lg:items-start lg:justify-between">
        <div className="space-y-2">
          {total > 0 ? (
            <div className="inline-flex items-center gap-2 rounded-full bg-amber-100 px-3 py-1 text-xs font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
              <MessageSquareHeart className="h-3.5 w-3.5" />
              {average} ★ ({total} {t.reviewsCount})
            </div>
          ) : (
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-100 px-3 py-1 text-xs font-bold text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              <MessageSquareHeart className="h-3.5 w-3.5" />
              {loading ? "..." : t.emptyTitle}
            </div>
          )}

          <h2 className="text-xl font-bold text-slate-900 dark:text-slate-100">
            {t.title}
          </h2>
          <p className="max-w-xl text-sm text-slate-600 dark:text-slate-400">
            {t.subtitle}
          </p>
        </div>

        {!user ? (
          <div className="flex flex-col items-start gap-3 rounded-2xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-800/60 lg:max-w-sm">
            <p className="text-xs font-medium text-slate-600 dark:text-slate-300">
              {t.signInPrompt}
            </p>
            <button
              type="button"
              onClick={onOpenAuth}
              className="inline-flex items-center gap-2 rounded-xl bg-civic-maroon px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark"
            >
              <LogIn className="h-3.5 w-3.5" />
              {t.signInBtn}
            </button>
          </div>
        ) : (
          <form onSubmit={(e) => void handleSubmit(e)} className="w-full max-w-md space-y-3">
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onMouseEnter={() => setHover(star)}
                  onMouseLeave={() => setHover(0)}
                  onClick={() => {
                    setRating(star);
                    setSavedBanner(false);
                  }}
                  aria-label={`Rate ${star} stars`}
                  className="rounded-xl p-1 transition-transform hover:scale-110"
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
                value={comment}
                onChange={(e) => {
                  setComment(e.target.value);
                  setSavedBanner(false);
                }}
                placeholder={t.placeholder}
                className="flex-1 rounded-2xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs text-slate-900 outline-none transition focus:border-civic-maroon dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                disabled={rating === 0 || saving}
                className="inline-flex items-center gap-1.5 rounded-2xl bg-civic-maroon px-4 py-2 text-xs font-bold text-white shadow-sm transition hover:bg-civic-maroonDark disabled:opacity-50"
              >
                <Send className="h-3.5 w-3.5" />
                {hasExisting ? t.update : t.submit}
              </button>
            </div>

            {savedBanner && (
              <p className="inline-flex items-center gap-1.5 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                <CheckCircle2 className="h-3.5 w-3.5" />
                {t.saved}
              </p>
            )}
          </form>
        )}
      </div>

      {reviews.length > 0 && (
        <div className="space-y-3 border-t border-slate-100 pt-5 dark:border-slate-800">
          <div className="grid gap-3 md:grid-cols-2">
            {visibleReviews.map((rev) => (
              <div
                key={rev.uid}
                className="rounded-2xl border border-slate-200/80 bg-slate-50/70 p-4 dark:border-slate-800 dark:bg-slate-800/50"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    {rev.photoURL ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={rev.photoURL}
                        alt={rev.displayName}
                        className="h-7 w-7 rounded-full object-cover"
                      />
                    ) : (
                      <span className="flex h-7 w-7 items-center justify-center rounded-full bg-civic-maroon text-xs font-bold text-white">
                        {rev.displayName?.charAt(0)?.toUpperCase() || "C"}
                      </span>
                    )}
                    <div>
                      <p className="text-xs font-bold text-slate-900 dark:text-slate-100">
                        {rev.displayName}
                      </p>
                      <p className="text-[10px] text-slate-500 dark:text-slate-400">
                        {new Date(rev.createdAtMs).toLocaleDateString()}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-0.5">
                    {Array.from({ length: 5 }).map((_, idx) => (
                      <Star
                        key={idx}
                        className={`h-3.5 w-3.5 ${
                          idx < rev.rating
                            ? "fill-amber-400 text-amber-400"
                            : "text-slate-300 dark:text-slate-700"
                        }`}
                      />
                    ))}
                  </div>
                </div>
                {rev.comment && (
                  <p className="mt-2 text-xs leading-relaxed text-slate-600 dark:text-slate-300">
                    {rev.comment}
                  </p>
                )}
              </div>
            ))}
          </div>

          {reviews.length > 4 && (
            <button
              type="button"
              onClick={() => setShowAll((v) => !v)}
              className="inline-flex items-center gap-1 text-xs font-bold text-civic-maroon hover:underline dark:text-amber-400"
            >
              {showAll ? t.showLess : `${t.showMore} (${reviews.length})`}
              <ChevronDown
                className={`h-3.5 w-3.5 transition-transform ${
                  showAll ? "rotate-180" : ""
                }`}
              />
            </button>
          )}
        </div>
      )}
    </section>
  );
}
