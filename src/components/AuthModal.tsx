"use client";

import { useState } from "react";
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  signInWithPopup,
  updateProfile,
  type User,
} from "firebase/auth";
import { AlertCircle, Lock, Mail, User as UserIcon, X } from "lucide-react";
import { auth, googleProvider, isFirebaseConfigured } from "@/lib/firebase";
import type { Language } from "@/lib/types";

interface AuthModalProps {
  open: boolean;
  lang: Language;
  onClose: () => void;
  onAuthSuccess?: (user: User) => void;
}

const COPY: Record<
  Language,
  {
    signInTitle: string;
    signUpTitle: string;
    subtitle: string;
    googleBtn: string;
    orEmail: string;
    nameLabel: string;
    namePlaceholder: string;
    emailLabel: string;
    emailPlaceholder: string;
    passwordLabel: string;
    passwordPlaceholder: string;
    signInBtn: string;
    signUpBtn: string;
    noAccount: string;
    hasAccount: string;
    switchSignUp: string;
    switchSignIn: string;
    notConfigured: string;
    genericError: string;
  }
> = {
  en: {
    signInTitle: "Sign in to GovGuide SL",
    signUpTitle: "Create your Citizen Account",
    subtitle: "Save your document checklists and bookmarked services across devices.",
    googleBtn: "Continue with Google",
    orEmail: "or continue with email",
    nameLabel: "Full Name",
    namePlaceholder: "Kasun Perera",
    emailLabel: "Email Address",
    emailPlaceholder: "you@example.com",
    passwordLabel: "Password",
    passwordPlaceholder: "At least 6 characters",
    signInBtn: "Sign In",
    signUpBtn: "Create Account",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    switchSignUp: "Sign Up",
    switchSignIn: "Sign In",
    notConfigured:
      "Firebase authentication is not configured yet. Add NEXT_PUBLIC_FIREBASE_* keys to .env.local to enable sign in.",
    genericError: "Authentication failed. Please check your details and try again.",
  },
  si: {
    signInTitle: "GovGuide SL වෙත පිවිසෙන්න",
    signUpTitle: "ඔබගේ පුරවැසි ගිණුම සාදන්න",
    subtitle: "ඔබගේ ලේඛන පිරික්සුම් ලැයිස්තු සහ සුරැකි සේවා උපාංග අතර සුරකින්න.",
    googleBtn: "Google සමඟ ඉදිරියට යන්න",
    orEmail: "හෝ ඊමේල් මගින් පිවිසෙන්න",
    nameLabel: "සම්පූර්ණ නම",
    namePlaceholder: "කසුන් පෙරේරා",
    emailLabel: "ඊමේල් ලිපිනය",
    emailPlaceholder: "you@example.com",
    passwordLabel: "මුරපදය",
    passwordPlaceholder: "අවම වශයෙන් අක්ෂර 6ක්",
    signInBtn: "පිවිසෙන්න",
    signUpBtn: "ගිණුම සාදන්න",
    noAccount: "ගිණුමක් නැද්ද?",
    hasAccount: "දැනටමත් ගිණුමක් තිබේද?",
    switchSignUp: "ලියාපදිංචි වන්න",
    switchSignIn: "පිවිසෙන්න",
    notConfigured:
      "Firebase සත්‍යාපනය තවමත් සකසා නොමැත. පිවිසීම සක්‍රීය කිරීමට .env.local වෙත NEXT_PUBLIC_FIREBASE_* යතුරු එක් කරන්න.",
    genericError: "පිවිසීම අසාර්ථක විය. කරුණාකර ඔබගේ තොරතුරු පරීක්ෂා කර නැවත උත්සාහ කරන්න.",
  },
  ta: {
    signInTitle: "GovGuide SL இல் உள்நுழையவும்",
    signUpTitle: "உங்கள் குடிமகன் கணக்கை உருவாக்கவும்",
    subtitle: "உங்கள் ஆவண சரிபார்ப்பு பட்டியல்கள் மற்றும் சேமித்த சேவைகளை சாதனங்களில் ஒத்திசைக்கவும்.",
    googleBtn: "Google உடன் தொடரவும்",
    orEmail: "அல்லது மின்னஞ்சல் மூலம் தொடரவும்",
    nameLabel: "முழுப் பெயர்",
    namePlaceholder: "கசுன் பெரேரா",
    emailLabel: "மின்னஞ்சல் முகவரி",
    emailPlaceholder: "you@example.com",
    passwordLabel: "கடவுச்சொல்",
    passwordPlaceholder: "குறைந்தது 6 எழுத்துக்கள்",
    signInBtn: "உள்நுழையவும்",
    signUpBtn: "கணக்கை உருவாக்கவும்",
    noAccount: "கணக்கு இல்லையா?",
    hasAccount: "ஏற்கனவே கணக்கு உள்ளதா?",
    switchSignUp: "பதிவு செய்யவும்",
    switchSignIn: "உள்நுழையவும்",
    notConfigured:
      "Firebase அங்கீகாரம் இன்னும் அமைக்கப்படவில்லை. உள்நுழைவை இயக்க .env.local இல் NEXT_PUBLIC_FIREBASE_* விசைகளைச் சேர்க்கவும்.",
    genericError: "அங்கீகாரம் தோல்வியடைந்தது. உங்கள் விவரங்களைச் சரிபார்த்து மீண்டும் முயற்சிக்கவும்.",
  },
};

export function AuthModal({ open, lang, onClose, onAuthSuccess }: AuthModalProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!open) return null;

  const t = COPY[lang] || COPY.en;

  const handleGoogleSignIn = async () => {
    if (!auth || !googleProvider) {
      setError(t.notConfigured);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const result = await signInWithPopup(auth, googleProvider);
      onAuthSuccess?.(result.user);
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t.genericError;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!auth) {
      setError(t.notConfigured);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      if (mode === "signup") {
        const cred = await createUserWithEmailAndPassword(auth, email.trim(), password);
        if (name.trim()) {
          await updateProfile(cred.user, { displayName: name.trim() });
        }
        onAuthSuccess?.(cred.user);
      } else {
        const cred = await signInWithEmailAndPassword(auth, email.trim(), password);
        onAuthSuccess?.(cred.user);
      }
      onClose();
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : t.genericError;
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4 backdrop-blur-sm animate-fade-in"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <div
        className="relative w-full max-w-md overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-2xl animate-sheet-up dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="absolute right-4 top-4 rounded-full p-2 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-slate-200"
        >
          <X className="h-5 w-5" />
        </button>

        <div className="mb-5 pr-8">
          <h2 className="text-xl font-bold text-slate-900 dark:text-white">
            {mode === "signin" ? t.signInTitle : t.signUpTitle}
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {t.subtitle}
          </p>
        </div>

        {!isFirebaseConfigured && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800 dark:border-amber-800/60 dark:bg-amber-950/40 dark:text-amber-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{t.notConfigured}</span>
          </div>
        )}

        {error && (
          <div className="mb-4 flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-700 dark:border-rose-800/60 dark:bg-rose-950/40 dark:text-rose-300">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
            <span>{error}</span>
          </div>
        )}

        <button
          type="button"
          onClick={handleGoogleSignIn}
          disabled={loading}
          className="flex w-full items-center justify-center gap-2.5 rounded-2xl border border-slate-200 bg-white px-4 py-2.5 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700/80"
        >
          <svg className="h-4 w-4" viewBox="0 0 24 24" aria-hidden="true">
            <path
              fill="#4285F4"
              d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
            />
            <path
              fill="#34A853"
              d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
            />
            <path
              fill="#FBBC05"
              d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
            />
            <path
              fill="#EA4335"
              d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
            />
          </svg>
          {t.googleBtn}
        </button>

        <div className="my-4 flex items-center gap-3">
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
          <span className="text-xs font-medium text-slate-400">{t.orEmail}</span>
          <div className="h-px flex-1 bg-slate-200 dark:bg-slate-800" />
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {mode === "signup" && (
            <div>
              <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
                {t.nameLabel}
              </label>
              <div className="relative">
                <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder={t.namePlaceholder}
                  required
                  className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-civic-maroon focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-amber-400"
                />
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.emailLabel}
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder={t.emailPlaceholder}
                required
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-civic-maroon focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-amber-400"
              />
            </div>
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700 dark:text-slate-300">
              {t.passwordLabel}
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder={t.passwordPlaceholder}
                minLength={6}
                required
                className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-3.5 text-sm text-slate-900 outline-none transition focus:border-civic-maroon focus:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:focus:border-amber-400"
              />
            </div>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-2xl bg-civic-maroon py-2.5 text-sm font-semibold text-white shadow-md shadow-civic-maroon/20 transition hover:bg-civic-maroonDark disabled:opacity-60"
          >
            {loading ? "..." : mode === "signin" ? t.signInBtn : t.signUpBtn}
          </button>
        </form>

        <p className="mt-4 text-center text-xs text-slate-500 dark:text-slate-400">
          {mode === "signin" ? t.noAccount : t.hasAccount}{" "}
          <button
            type="button"
            onClick={() => {
              setMode(mode === "signin" ? "signup" : "signin");
              setError(null);
            }}
            className="font-semibold text-civic-maroon hover:underline dark:text-amber-400"
          >
            {mode === "signin" ? t.switchSignUp : t.switchSignIn}
          </button>
        </p>
      </div>
    </div>
  );
}
