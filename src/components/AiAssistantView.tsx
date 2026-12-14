"use client";

import React, { useEffect, useRef, useState } from "react";
import {
  AlertTriangle,
  Bot,
  CheckCircle2,
  Circle,
  ExternalLink,
  History,
  Mic,
  PhoneCall,
  RotateCcw,
  Search,
  Send,
  ShieldCheck,
  Sparkles,
  Square,
  Trash2,
  User,
  Volume2,
  WifiOff,
} from "lucide-react";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import type { ChatResponsePayload, Language, ServiceRecord } from "@/lib/types";
import { UI_STRINGS } from "@/lib/i18n";

interface ChatMessage {
  id: string;
  role: "user" | "model";
  text: string;
  translations?: Partial<Record<Language, string>>;
  payload?: ChatResponsePayload & {
    status?: string;
    suggestedQuery?: string;
    translations?: Partial<Record<Language, string>>;
    checklistItems?: Array<{
      id: string;
      label: string;
      labels?: Partial<Record<Language, string>>;
      category: "original" | "certified_copy";
      serviceId: string;
    }>;
  };
}

interface ChatSession {
  id: string;
  title: string;
  updatedAt: string;
  messages: ChatMessage[];
}

const CHAT_HISTORY_KEY = "govguide_sl_chat_history_v2";

interface AiAssistantViewProps {
  language: Language;
  checkedDocs: Record<string, boolean>;
  onToggleDoc: (docId: string) => void;
  queuedPrompt: string | null;
  onConsumeQueuedPrompt: () => void;
  onServiceCached?: (service: ServiceRecord) => void;
}

function parseInlineBold(str: string) {
  const cleanStr = str.replace(/<br\s*\/?>/gi, " • ");
  const parts = cleanStr.split(/(\*\*[^*]+\*\*)/g);
  return parts.map((part, i) =>
    part.startsWith("**") && part.endsWith("**") ? (
      <strong key={i} className="font-bold text-slate-900 dark:text-white">
        {part.slice(2, -2)}
      </strong>
    ) : (
      part
    )
  );
}

function renderFormattedText(text: string) {
  const lines = text.split("\n");
  const elements: React.ReactNode[] = [];
  let i = 0;

  while (i < lines.length) {
    const line = lines[i].trim();

    if (/^-{3,}$/.test(line)) {
      elements.push(
        <hr key={i} className="my-2.5 border-slate-200/80 dark:border-slate-700" />
      );
      i++;
      continue;
    }

    if (/^#{1,4}\s+/.test(line)) {
      const headingText = line.replace(/^#{1,4}\s+/, "");
      elements.push(
        <h4
          key={i}
          className="mt-3 mb-1.5 text-sm font-extrabold text-[#8D153A] dark:text-amber-400 border-b border-rose-100 dark:border-slate-800 pb-1"
        >
          {parseInlineBold(headingText)}
        </h4>
      );
      i++;
      continue;
    }

    if (line.startsWith("|") && line.endsWith("|")) {
      const tableLines: string[] = [];
      while (
        i < lines.length &&
        lines[i].trim().startsWith("|") &&
        lines[i].trim().endsWith("|")
      ) {
        tableLines.push(lines[i].trim());
        i++;
      }

      const dataRows = tableLines.filter((row) => !/^[\s|:-]+$/.test(row));

      if (dataRows.length > 0) {
        const parseRow = (row: string) =>
          row
            .slice(1, -1)
            .split("|")
            .map((cell) => cell.trim());

        const headers = parseRow(dataRows[0]);
        const bodyRows = dataRows.slice(1).map(parseRow);

        elements.push(
          <div
            key={`tbl-${i}`}
            className="my-2.5 overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-2xs dark:border-slate-700 dark:bg-slate-900"
          >
            <table className="w-full border-collapse text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-100/90 text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100">
                  {headers.map((h, idx) => (
                    <th key={idx} className="px-3 py-2.5 font-bold">
                      {parseInlineBold(h)}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800">
                {bodyRows.map((cells, rIdx) => (
                  <tr
                    key={rIdx}
                    className="transition hover:bg-rose-50/30 dark:hover:bg-slate-800/60 align-top"
                  >
                    {cells.map((cell, cIdx) => (
                      <td
                        key={cIdx}
                        className={`px-3 py-2.5 leading-relaxed ${
                          cIdx === 0
                            ? "font-bold text-slate-900 dark:text-white whitespace-nowrap sm:whitespace-normal"
                            : "text-slate-700 dark:text-slate-300"
                        }`}
                      >
                        {parseInlineBold(cell)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        );
      }
      continue;
    }

    if (!line) {
      elements.push(<div key={i} className="h-1" />);
      i++;
      continue;
    }

    if (/^[-•*]\s+/.test(line)) {
      const cleaned = line.replace(/^[-•*]\s+/, "");
      elements.push(
        <div key={i} className="flex items-start gap-2 pl-1">
          <span className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-civic-maroon dark:bg-amber-400" />
          <span className="leading-relaxed">{parseInlineBold(cleaned)}</span>
        </div>
      );
      i++;
      continue;
    }

    const numMatch = line.match(/^(\d+\.)\s+(.*)$/);
    if (numMatch) {
      elements.push(
        <div key={i} className="flex items-start gap-2 pl-1">
          <span className="font-bold text-[#8D153A] dark:text-amber-400 shrink-0">
            {numMatch[1]}
          </span>
          <span className="leading-relaxed">{parseInlineBold(numMatch[2])}</span>
        </div>
      );
      i++;
      continue;
    }

    elements.push(
      <p key={i} className="leading-relaxed">
        {parseInlineBold(line)}
      </p>
    );
    i++;
  }

  return elements;
}

export function AiAssistantView({
  language,
  checkedDocs,
  onToggleDoc,
  queuedPrompt,
  onConsumeQueuedPrompt,
}: AiAssistantViewProps) {
  const t = UI_STRINGS[language];
  const isOnline = useOnlineStatus();
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [sessions, setSessions] = useState<ChatSession[]>([]);
  const [activeSessionId, setActiveSessionId] = useState<string>(
    () => `session-${Date.now()}`
  );
  const [showHistory, setShowHistory] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [speakingMsgId, setSpeakingMsgId] = useState<string | null>(null);
  const [translatingIds, setTranslatingIds] = useState<Record<string, boolean>>({});
  const attemptedRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) {
        window.speechSynthesis.cancel();
      }
    };
  }, []);

  function handleVoicePrompt() {
    type SpeechRecInstance = {
      lang: string;
      interimResults: boolean;
      onstart: () => void;
      onend: () => void;
      onerror: () => void;
      onresult: (e: { results: Array<Array<{ transcript: string }>> }) => void;
      start: () => void;
    };
    const win = window as unknown as {
      SpeechRecognition?: new () => SpeechRecInstance;
      webkitSpeechRecognition?: new () => SpeechRecInstance;
    };
    const SpeechRec = win.SpeechRecognition || win.webkitSpeechRecognition;
    if (!SpeechRec) {
      alert("Voice Assistant works on Chrome, Edge, and Android browsers.");
      return;
    }
    const recognition = new SpeechRec();
    recognition.lang =
      language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-LK";
    recognition.interimResults = false;
    recognition.onstart = () => setIsListening(true);
    recognition.onend = () => setIsListening(false);
    recognition.onerror = () => setIsListening(false);
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript || "";
      if (transcript.trim()) {
        setInput(transcript.trim());
        void submitQuery(transcript.trim());
      }
    };
    recognition.start();
  }

  function handleSpeakMessage(msgId: string, rawText: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) {
      return;
    }
    if (speakingMsgId === msgId) {
      window.speechSynthesis.cancel();
      setSpeakingMsgId(null);
      return;
    }
    window.speechSynthesis.cancel();
    const cleanText = rawText
      .replace(/[#*|_-]+/g, " ")
      .replace(/\s+/g, " ")
      .trim();
    const utterance = new SpeechSynthesisUtterance(cleanText);
    utterance.lang =
      language === "si" ? "si-LK" : language === "ta" ? "ta-LK" : "en-US";
    utterance.onend = () => setSpeakingMsgId(null);
    utterance.onerror = () => setSpeakingMsgId(null);
    setSpeakingMsgId(msgId);
    window.speechSynthesis.speak(utterance);
  }

  useEffect(() => {
    try {
      window.localStorage.removeItem("govguide_sl_chat_history_v1");
      const raw = window.localStorage.getItem(CHAT_HISTORY_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as ChatSession[];
        if (Array.isArray(parsed)) setSessions(parsed);
      }
    } catch {
      // ignore
    }
  }, []);

  useEffect(() => {
    if (messages.length === 0) return;
    const firstUserMsg = messages.find((m) => m.role === "user")?.text || "Chat";
    const title =
      firstUserMsg.length > 50 ? `${firstUserMsg.slice(0, 47)}...` : firstUserMsg;
    setSessions((prev) => {
      const updated: ChatSession = {
        id: activeSessionId,
        title,
        updatedAt: new Date().toISOString(),
        messages,
      };
      const next = [updated, ...prev.filter((s) => s.id !== activeSessionId)].slice(
        0,
        20
      );
      try {
        window.localStorage.setItem(CHAT_HISTORY_KEY, JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  }, [messages, activeSessionId]);

  useEffect(() => {
    if (!isOnline || messages.length === 0) return;

    const untranslated = messages.filter((m) => {
      if (m.role !== "model" || !m.text) return false;
      const alreadyHas =
        Boolean(m.translations?.[language]) ||
        Boolean(m.payload?.translations?.[language]);
      const attemptKey = `${m.id}:${language}`;
      return !alreadyHas && !attemptedRef.current.has(attemptKey);
    });

    if (untranslated.length === 0) return;

    untranslated.forEach((msg) => {
      const attemptKey = `${msg.id}:${language}`;
      attemptedRef.current.add(attemptKey);
      setTranslatingIds((prev) => ({ ...prev, [msg.id]: true }));

      fetch("/api/translate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          text: msg.text,
          targetLanguage: language,
        }),
      })
        .then((r) => (r.ok ? r.json() : null))
        .then((data: { translatedText?: string } | null) => {
          if (data?.translatedText) {
            setMessages((prev) =>
              prev.map((item) =>
                item.id === msg.id
                  ? {
                      ...item,
                      translations: {
                        ...(item.translations || {}),
                        [language]: data.translatedText!,
                      },
                    }
                  : item
              )
            );
          }
        })
        .catch(() => {})
        .finally(() => {
          setTranslatingIds((prev) => {
            const copy = { ...prev };
            delete copy[msg.id];
            return copy;
          });
        });
    });
  }, [language, messages, isOnline]);

  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const bottomRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  async function submitQuery(queryText: string) {
    const trimmed = queryText.trim();
    if (!trimmed || loading) return;

    setErrorMsg(null);
    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      text: trimmed,
    };

    const nextHistory = [...messages, userMsg];
    setMessages(nextHistory);
    setInput("");
    setLoading(true);

    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: trimmed,
          language,
          history: messages.slice(-6).map((m) => ({
            role: m.role,
            text: m.translations?.en || m.text,
          })),
        }),
      });

      if (!res.ok) {
        throw new Error(`HTTP ${res.status}`);
      }

      const payload = await res.json();
      const answerText = payload.answer || payload.reply || "";
      const preCachedTranslations = payload.translations || {
        [language]: answerText,
      };

      const modelMsg: ChatMessage = {
        id: `m-${Date.now()}`,
        role: "model",
        text: answerText,
        translations: preCachedTranslations,
        payload,
      };
      setMessages((prev) => [...prev, modelMsg]);
    } catch (err) {
      console.error("AI chat error:", err);
      setErrorMsg(
        language === "si"
          ? "සේවාව සමඟ සම්බන්ධ වීමට නොහැකි විය. කරුණාකර නැවත උත්සාහ කරන්න හෝ 1919 අමතන්න."
          : language === "ta"
            ? "சேவையுடன் இணைக்க முடியவில்லை. மீண்டும் முயற்சிக்கவும் அல்லது 1919 ஐ அழைக்கவும்."
            : "Could not reach the assistant service. Please try again or call 1919."
      );
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (queuedPrompt) {
      const prompt = queuedPrompt;
      onConsumeQueuedPrompt();
      void submitQuery(prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [queuedPrompt]);

  function handleSearchOnHomepage(queryToSearch: string) {
    const cleanQ = queryToSearch.trim();
    try {
      window.sessionStorage.setItem("govguide_pending_search", cleanQ);
    } catch {
      // ignore
    }
    window.dispatchEvent(
      new CustomEvent("govguide:search-homepage", {
        detail: { query: cleanQ },
      })
    );
    window.location.href = `/?search=${encodeURIComponent(cleanQ)}`;
  }

  return (
    <div className="animate-fade-up flex flex-col rounded-2xl border border-slate-200/80 bg-white shadow-xs overflow-hidden min-h-[70vh] dark:border-slate-800 dark:bg-[#0F172A]">
      {/* Assistant Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200/80 bg-white px-4 py-4 dark:border-slate-800 dark:bg-[#0F172A] sm:px-6">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-gradient-to-br from-civic-maroon to-civic-maroonDark text-white shadow-sm">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900 dark:text-white">{t.aiTitle}</h2>
            <p className="text-[11px] text-slate-500 dark:text-slate-400">{t.aiSubtitle}</p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowHistory((v) => !v)}
            className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-semibold transition active:scale-95 ${
              showHistory
                ? "border-[#8D153A] bg-[#8D153A]/10 text-[#8D153A] dark:border-amber-400 dark:bg-amber-400/15 dark:text-amber-300"
                : "border-slate-200 bg-white text-slate-600 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
            }`}
          >
            <History className="h-3 w-3" />
            <span>
              {language === "si"
                ? `ඉතිහාසය (${sessions.length})`
                : language === "ta"
                  ? `வரலாறு (${sessions.length})`
                  : `History (${sessions.length})`}
            </span>
          </button>
          {messages.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setMessages([]);
                setActiveSessionId(`session-${Date.now()}`);
                setErrorMsg(null);
              }}
              className="inline-flex items-center gap-1 rounded-full border border-slate-200 bg-white px-2.5 py-1 text-[11px] font-semibold text-slate-600 transition hover:bg-slate-100 active:scale-95"
            >
              <RotateCcw className="h-3 w-3" />
              <span>{t.aiNewChat}</span>
            </button>
          )}
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-200 bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-800">
            <Sparkles className="h-3 w-3" />
            <span>Voice + RAG</span>
          </span>
        </div>
      </div>

      {/* Past Chat History Drawer */}
      {showHistory && (
        <div className="border-b border-slate-200 bg-slate-50/90 px-4 py-3 dark:border-slate-800 dark:bg-[#0B0F19] sm:px-5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 dark:text-slate-400">
              {language === "si"
                ? "පසුගිය සංවාද"
                : language === "ta"
                  ? "முந்தைய உரையாடல்கள்"
                  : "Past Chat History"}
            </p>
            {sessions.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSessions([]);
                  window.localStorage.removeItem(CHAT_HISTORY_KEY);
                }}
                className="text-[11px] font-semibold text-rose-600 hover:underline dark:text-rose-400"
              >
                Clear all
              </button>
            )}
          </div>
          {sessions.length === 0 ? (
            <p className="text-xs text-slate-500 dark:text-slate-400">
              No past chats yet. Ask a question below to start!
            </p>
          ) : (
            <div className="max-h-44 space-y-1.5 overflow-y-auto pr-1">
              {sessions.map((s) => (
                <div
                  key={s.id}
                  className={`flex items-center justify-between gap-2 rounded-xl border px-3 py-2 text-xs transition ${
                    s.id === activeSessionId
                      ? "border-[#8D153A]/40 bg-white shadow-xs dark:border-amber-400/40 dark:bg-[#111827]"
                      : "border-slate-200/80 bg-white/70 hover:bg-white dark:border-slate-800 dark:bg-[#111827]/70 dark:hover:bg-[#111827]"
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveSessionId(s.id);
                      setMessages(s.messages);
                      setShowHistory(false);
                    }}
                    className="min-w-0 flex-1 text-left"
                  >
                    <p className="truncate font-semibold text-slate-800 dark:text-slate-100">
                      {s.title}
                    </p>
                    <p className="text-[10px] text-slate-400">
                      {new Date(s.updatedAt).toLocaleString()}
                    </p>
                  </button>
                  <button
                    type="button"
                    aria-label="Delete chat"
                    onClick={() => {
                      const next = sessions.filter((x) => x.id !== s.id);
                      setSessions(next);
                      window.localStorage.setItem(
                        CHAT_HISTORY_KEY,
                        JSON.stringify(next)
                      );
                    }}
                    className="rounded-lg p-1 text-slate-400 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Chat Thread */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4 dark:bg-[#0B0F19]/40 sm:p-5">
        {!isOnline && (
          <div className="flex items-start gap-2.5 rounded-2xl border border-amber-300 bg-amber-50 p-3.5 text-xs font-medium text-amber-950 dark:border-amber-500/30 dark:bg-amber-950/30 dark:text-amber-200">
            <WifiOff className="mt-0.5 h-4 w-4 shrink-0 text-amber-600 dark:text-amber-400" />
            <span>
              {language === "si"
                ? "අන්තර්ජාල සම්බන්ධතාවය නොමැත — AI සහායකයා සහ නව සේවා සෙවීමට අන්තර්ජාලයට සම්බන්ධ වන්න. දැනට ඇති සියලුම සේවා සහ ලැයිස්තු Offline භාවිතා කළ හැක."
                : language === "ta"
                  ? "இணைய இணைப்பு இல்லை — AI வழிகாட்டி மற்றும் புதிய சேவைகளைத் தேட இணையத்துடன் இணைக்கவும். ஏற்கனவே உள்ள அனைத்து சேவைகளும் ஆஃப்லைனில் கிடைக்கும்."
                  : "No Internet Connection — Please connect to the internet to use AI Guide & search for new services. All saved services and checklists remain available offline."}
            </span>
          </div>
        )}
        {messages.length === 0 && (
          <div className="space-y-4 py-2">
            <div className="rounded-2xl border border-stone-200/80 bg-stone-50/70 p-4 dark:border-slate-800 dark:bg-[#111827] sm:p-5">
              <div className="flex items-start gap-3">
                <div className="mt-0.5 hidden sm:flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-civic-maroon/10 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
                  <Sparkles className="h-5 w-5" />
                </div>
                <div>
                  <h3 className="text-sm font-bold text-slate-900 dark:text-slate-100 sm:text-base">
                    {t.aiWelcomeTitle}
                  </h3>
                  <p className="mt-1.5 text-xs leading-relaxed text-slate-600 dark:text-slate-300 sm:text-sm">
                    {t.aiWelcomeBody}
                  </p>
                </div>
              </div>
            </div>

            <div>
              <p className="text-xs font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {t.aiSuggestedLabel}
              </p>
              <div className="mt-2.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {t.aiSuggestedPrompts.map((prompt, idx) => (
                  <button
                    key={idx}
                    type="button"
                    style={{ animationDelay: `${idx * 45}ms` }}
                    onClick={() => void submitQuery(prompt)}
                    className="animate-fade-up rounded-2xl border border-stone-200/80 bg-white px-3.5 py-2.5 text-left text-xs font-medium text-slate-700 shadow-2xs transition-all duration-200 hover:-translate-y-0.5 hover:border-civic-maroon/40 hover:bg-rose-50/40 hover:text-civic-maroon hover:shadow-sm active:scale-[0.99] dark:border-slate-800 dark:bg-slate-800/80 dark:text-amber-200 dark:hover:border-amber-400/50 dark:hover:bg-slate-800"
                  >
                    {prompt}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}

        {messages.map((msg) => {
          if (msg.role === "user") {
            return (
              <div
                key={msg.id}
                className="animate-msg-in flex justify-end gap-2.5"
              >
                <div className="max-w-[85%] rounded-2xl rounded-tr-sm bg-gradient-to-br from-civic-maroon to-civic-maroonDark px-4 py-2.5 text-sm text-white shadow-sm">
                  {msg.text}
                </div>
                <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-slate-200 text-slate-700">
                  <User className="h-4 w-4" />
                </div>
              </div>
            );
          }

          const p = msg.payload;
          const isNotInDirectory = p?.status === "not_in_directory";
          const suggestedQ = p?.suggestedQuery || "";
          const isSpeakingThis = speakingMsgId === msg.id;
          const resolvedText =
            msg.translations?.[language] ||
            p?.translations?.[language] ||
            msg.text;

          return (
            <div key={msg.id} className="animate-msg-in flex items-start gap-2.5">
              <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white shadow-xs">
                <Bot className="h-4 w-4" />
              </div>

              <div className="max-w-[92%] flex-1 space-y-3 rounded-2xl rounded-tl-sm border border-stone-200/80 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-[#111827] sm:p-4">
                {/* Status Badges + Read Aloud Voice Button */}
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex flex-wrap items-center gap-2">
                    {p &&
                      (isNotInDirectory ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-rose-100 px-2.5 py-0.5 text-[11px] font-semibold text-civic-maroon dark:bg-rose-950/60 dark:text-rose-300">
                          <Search className="h-3 w-3" />
                          {language === "si"
                            ? "නව සේවාවක් සොයන්න"
                            : language === "ta"
                              ? "புதிய சேவையைத் தேடுங்கள்"
                              : "New Service Discovery"}
                        </span>
                      ) : p.grounded ? (
                        <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                          <ShieldCheck className="h-3 w-3" />
                          {t.aiVerifiedBadge}
                        </span>
                      ) : (
                        <span className="inline-flex items-center gap-1 rounded-full bg-amber-100 px-2.5 py-0.5 text-[11px] font-semibold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                          <AlertTriangle className="h-3 w-3" />
                          {t.aiUnverifiedBadge}
                        </span>
                      ))}
                  </div>

                  {/* Voice Read-Aloud Button */}
                  <button
                    type="button"
                    onClick={() => handleSpeakMessage(msg.id, resolvedText)}
                    className={`inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-bold transition active:scale-95 ${
                      isSpeakingThis
                        ? "border-rose-300 bg-rose-100 text-rose-800 dark:border-rose-700 dark:bg-rose-950/60 dark:text-rose-300"
                        : "border-slate-200 bg-white text-slate-600 hover:border-teal-300 hover:text-teal-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:border-amber-400 dark:hover:text-amber-300"
                    }`}
                  >
                    {isSpeakingThis ? (
                      <>
                        <Square className="h-3 w-3 fill-current" />
                        <span>Stop</span>
                      </>
                    ) : (
                      <>
                        <Volume2 className="h-3 w-3" />
                        <span>
                          {language === "si"
                            ? "අසන්න"
                            : language === "ta"
                              ? "கேளுங்கள்"
                              : "Listen"}
                        </span>
                      </>
                    )}
                  </button>
                </div>

                {/* Answer Text */}
                <div className="space-y-1 text-sm leading-relaxed text-slate-800 dark:text-slate-100">
                  {translatingIds[msg.id] ? (
                    <p className="text-xs italic text-slate-500 dark:text-slate-400">
                      {language === "si"
                        ? "සිංහලට පරිවර්තනය කරමින්..."
                        : language === "ta"
                          ? "தமிழில் மொழிபெயர்க்கப்படுகிறது..."
                          : "Translating..."}
                    </p>
                  ) : (
                    renderFormattedText(resolvedText)
                  )}
                </div>

                {/* Search on Homepage Action Button */}
                {isNotInDirectory && (
                  <div className="pt-1">
                    <button
                      type="button"
                      onClick={() => handleSearchOnHomepage(suggestedQ)}
                      className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-4 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:opacity-95 active:scale-95"
                    >
                      <Search className="h-3.5 w-3.5" />
                      <span>
                        {language === "si"
                          ? `මුල් පිටුවේ "${suggestedQ}" සොයන්න →`
                          : language === "ta"
                            ? `முகப்புப் பக்கத்தில் "${suggestedQ}" தேடுங்கள் →`
                            : `Search "${suggestedQ}" on Homepage →`}
                      </span>
                    </button>
                  </div>
                )}

                {/* Guided Eligibility Quiz Options */}
                {p?.quizQuestion && p.quizOptions && p.quizOptions.length > 0 && (
                  <div className="rounded-2xl border border-indigo-200 bg-indigo-50/70 p-3.5 dark:border-indigo-800/50 dark:bg-indigo-950/30">
                    <p className="text-xs font-bold text-indigo-950 dark:text-indigo-200 sm:text-sm">
                      {p.quizQuestion}
                    </p>
                    <div className="mt-2.5 flex flex-wrap gap-2">
                      {p.quizOptions.map((opt, idx) => (
                        <button
                          key={idx}
                          type="button"
                          onClick={() => void submitQuery(opt)}
                          className="rounded-xl border border-indigo-200 bg-white px-3 py-1.5 text-xs font-semibold text-indigo-900 shadow-2xs transition hover:border-indigo-400 hover:bg-indigo-100 active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-indigo-200 dark:hover:bg-slate-700"
                        >
                          {opt}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                {/* 1919 Hotline Callout */}
                {p?.suggestHotline1919 && !isNotInDirectory && (
                  <div className="flex flex-wrap items-center justify-between gap-2 rounded-xl border border-amber-300 bg-amber-50 p-3 dark:border-amber-500/30 dark:bg-amber-950/30">
                    <div className="text-xs text-amber-950 dark:text-amber-100">
                      <p className="font-bold">
                        1919 — Government Information Centre
                      </p>
                      <p className="text-amber-800 dark:text-amber-300">https://gic.gov.lk</p>
                    </div>
                    <a
                      href="tel:1919"
                      className="inline-flex items-center gap-1.5 rounded-xl bg-civic-maroon px-3.5 py-2 text-xs font-semibold text-white shadow-xs transition hover:bg-civic-maroonDark active:scale-95"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>{t.call1919}</span>
                    </a>
                  </div>
                )}

                {/* Interactive Checklist inside AI response */}
                {!isNotInDirectory &&
                  p &&
                  p.checklistItems &&
                  p.checklistItems.length > 0 && (
                    <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/70">
                      <h4 className="text-xs font-bold uppercase tracking-wider text-civic-maroon dark:text-amber-400">
                        {t.aiChecklistHeading}
                      </h4>
                      <div className="mt-2 space-y-1.5">
                        {p.checklistItems.map((item) => {
                          const checked = Boolean(checkedDocs[item.id]);
                          const itemLabel =
                            item.labels?.[language] || item.label;
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() => onToggleDoc(item.id)}
                              className={`flex w-full items-start gap-2.5 rounded-xl border px-3 py-2 text-left text-xs transition-all duration-200 active:scale-[0.99] sm:text-sm ${
                                checked
                                  ? "border-emerald-200 bg-emerald-50/75 text-emerald-950 dark:border-emerald-800/60 dark:bg-emerald-950/40 dark:text-emerald-200"
                                  : "border-slate-100 bg-slate-50/60 text-slate-800 hover:border-slate-200 hover:bg-slate-100/80 dark:border-slate-800 dark:bg-slate-800/60 dark:text-slate-100 dark:hover:bg-slate-800"
                              }`}
                            >
                              {checked ? (
                                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-emerald-600 animate-check-pop dark:text-emerald-400" />
                              ) : (
                                <Circle className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
                              )}
                              <span
                                className={
                                  checked
                                    ? "line-through decoration-emerald-400"
                                    : ""
                                }
                              >
                                {itemLabel}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  )}

                {/* Steps */}
                {!isNotInDirectory && p && p.steps && p.steps.length > 0 && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/70">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      {t.aiStepsHeading}
                    </h4>
                    <ol className="mt-2 space-y-2 text-xs text-slate-700 dark:text-slate-300 sm:text-sm">
                      {p.steps.map((step, i) => (
                        <li key={i} className="leading-relaxed">
                          {step}
                        </li>
                      ))}
                    </ol>
                  </div>
                )}

                {/* Fees & Processing Time */}
                {!isNotInDirectory && p && (p.feesSummary || p.processingTime) && (
                  <div className="rounded-2xl border border-slate-200 bg-white p-3.5 text-xs text-slate-700 space-y-1.5 shadow-2xs dark:border-slate-800 dark:bg-slate-900/70 dark:text-slate-300">
                    <h4 className="font-bold uppercase tracking-wider text-slate-700 dark:text-slate-200">
                      {t.aiFeesHeading}
                    </h4>
                    {p.feesSummary && <p>{p.feesSummary}</p>}
                    {p.processingTime && (
                      <p className="font-semibold text-teal-800 dark:text-teal-300">
                        {p.processingTime}
                      </p>
                    )}
                  </div>
                )}

                {/* Citations */}
                {!isNotInDirectory && p && p.citations && p.citations.length > 0 && (
                  <div className="pt-1">
                    <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                      {t.aiSourcesHeading}
                    </p>
                    <div className="mt-1.5 flex flex-wrap gap-1.5">
                      {p.citations.map((c, i) => (
                        <a
                          key={i}
                          href={c.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 rounded-xl border border-teal-200 bg-teal-50 px-2.5 py-1 text-xs font-semibold text-teal-900 transition hover:-translate-y-0.5 hover:bg-teal-100 dark:border-teal-800/60 dark:bg-teal-950/50 dark:text-teal-300 dark:hover:bg-teal-950"
                        >
                          <span>{c.title}</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          );
        })}

        {loading && (
          <div className="animate-msg-in flex items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal-700 text-white">
              <Bot className="h-4 w-4" />
            </div>
            <div className="flex items-center gap-2.5 rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-xs text-slate-600">
              <div className="flex items-center gap-1">
                <span
                  className="typing-dot h-1.5 w-1.5 rounded-full bg-civic-maroon"
                  style={{ animationDelay: "0ms" }}
                />
                <span
                  className="typing-dot h-1.5 w-1.5 rounded-full bg-civic-maroon"
                  style={{ animationDelay: "180ms" }}
                />
                <span
                  className="typing-dot h-1.5 w-1.5 rounded-full bg-civic-maroon"
                  style={{ animationDelay: "360ms" }}
                />
              </div>
              <span>{t.aiThinking}</span>
            </div>
          </div>
        )}

        {errorMsg && (
          <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800">
            {errorMsg}
          </div>
        )}

        <div ref={bottomRef} />
      </div>

      {/* Input Bar with Voice Mic Button */}
      <form
        onSubmit={(e) => {
          e.preventDefault();
          void submitQuery(input);
        }}
        className="border-t border-slate-200 bg-white p-3 dark:border-slate-800 dark:bg-slate-900 sm:p-4"
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={handleVoicePrompt}
            disabled={loading}
            title="Speak your question (Sinhala / Tamil / English)"
            aria-label="Voice Assistant Mic"
            className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl border transition active:scale-95 ${
              isListening
                ? "border-rose-500 bg-rose-600 text-white animate-pulse shadow-md"
                : "border-slate-300 bg-slate-50 text-slate-700 hover:border-[#8D153A] hover:bg-rose-50 hover:text-[#8D153A] dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            }`}
          >
            <Mic className="h-5 w-5" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={
              isListening
                ? language === "si"
                  ? "කතා කරන්න... (Listening...)"
                  : "Listening..."
                : t.aiInputPlaceholder
            }
            className="min-w-0 flex-1 rounded-2xl border border-slate-300 bg-slate-50 px-4 py-3 text-sm text-slate-900 placeholder:text-slate-400 transition focus:border-civic-maroon focus:bg-white focus:outline-none focus:ring-2 focus:ring-civic-maroon/15 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400 dark:focus:bg-slate-800"
          />

          <button
            type="submit"
            disabled={!isOnline || loading || !input.trim()}
            className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-civic-maroon to-civic-maroonDark px-4 py-3 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:-translate-y-0.5 hover:shadow disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0 active:scale-95"
          >
            <Send className="h-4 w-4" />
            <span className="hidden sm:inline">{t.aiSend}</span>
          </button>
        </div>
      </form>
    </div>
  );
}
