import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { loadKnowledgeBase } from "@/lib/services";
import { loadPendingServices } from "@/lib/pendingServices";
import type { Language, ServiceRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-120b",
  "qwen/qwen3-32b",
];

interface ChatRequestBody {
  message?: string;
  language?: Language;
  history?: Array<{ role: "user" | "model"; text: string }>;
}

const GENERIC_WORDS = new Set([
  "a", "an", "the", "for", "of", "in", "on", "to", "and", "or", "is", "are",
  "what", "how", "can", "i", "do", "get", "apply", "need", "needed", "required",
  "sri", "lanka", "srilanka", "government", "official", "service", "services",
  "certification", "certificate", "certificates", "transport", "permit", "permits",
  "license", "licence", "registration", "register", "application",
  "approval", "renewal", "renew", "copy", "copies", "change", "amendment",
  "card", "id", "form", "forms", "documents", "document", "steps", "fees", "fee",
  "online", "portal", "guide", "process", "procedure", "department", "ministry",
  "explain", "details", "about", "please", "tell", "me", "there", "any", "other",
  "another", "no", "more", "else", "alternative", "special", "cases", "lost", "replace",
]);

function getDomainKeywords(text: string): string[] {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\u0D80-\u0DFF\u0B80-\u0BFF\s]/g, " ")
    .split(/\s+/)
    .filter((w) => w.length >= 3 && !GENERIC_WORDS.has(w));
}

function hasTrueSubjectMatch(query: string, service: ServiceRecord): boolean {
  const keywords = getDomainKeywords(query);
  if (keywords.length === 0) return false;

  const searchable = [
    service.title?.en || "",
    service.title?.si || "",
    service.title?.ta || "",
    service.department?.en || "",
    service.summary?.en || "",
  ]
    .join(" ")
    .toLowerCase();

  return keywords.every((kw) => searchable.includes(kw));
}

async function searchGoogleSerperForChat(query: string) {
  if (!process.env.SERPER_API_KEY) return [];
  try {
    const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
    const res = await fetch(serperEndpoint, {
      method: "POST",
      headers: {
        "X-API-KEY": process.env.SERPER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: `${query} Sri Lanka government procedure additional documents exceptions site:gov.lk`,
        gl: "lk",
        num: 5,
      }),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return Array.isArray(data.organic) ? data.organic : [];
  } catch {
    return [];
  }
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as ChatRequestBody;
    const message = (body.message ?? "").trim();
    const language: Language =
      body.language === "si" || body.language === "ta" ? body.language : "en";
    const history = Array.isArray(body.history) ? body.history : [];

    if (!message) {
      return NextResponse.json(
        { error: "Message is required." },
        { status: 400 }
      );
    }

    const kb = loadKnowledgeBase();
    const pending = loadPendingServices();
    const allServices = [...kb.services, ...pending];

    let matchedService =
      allServices.find((svc) => hasTrueSubjectMatch(message, svc)) || null;

    if (!matchedService && history.length > 0) {
      for (let i = history.length - 1; i >= 0; i--) {
        const prevMatch =
          allServices.find((svc) =>
            hasTrueSubjectMatch(history[i].text, svc)
          ) || null;
        if (prevMatch) {
          matchedService = prevMatch;
          break;
        }
      }
    }

    if (!matchedService) {
      const cleanTopic = message
        .replace(
          /^(how to|how do i|what is|can i|where to|steps to|apply for|get a|get)\s+/i,
          ""
        )
        .replace(/\s+(in sri lanka|sri lanka)\??$/i, "")
        .replace(/\?+$/, "")
        .trim();

      const lettersOnly = cleanTopic.replace(/[^a-zA-Z]/g, "");
      const alphaNum = cleanTopic.replace(
        /[^a-zA-Z0-9\u0D80-\u0DFF\u0B80-\u0BFF]/g,
        ""
      );
      const isGibberish =
        alphaNum.length < 3 ||
        /(.)\1{3,}/i.test(cleanTopic) ||
        (lettersOnly.length >= 4 && !/[aeiouy]/i.test(lettersOnly));

      let isGovTopic = false;
      if (!isGibberish) {
        try {
          const check = await groq.chat.completions.create({
            model: "llama-3.3-70b-versatile",
            messages: [
              {
                role: "system",
                content:
                  'You are a strict classifier for a Sri Lankan Government Services portal. Reply ONLY with the single word "YES" if the user query is about an official Sri Lankan government service, civil document, license, permit, tax, state pension/EPF/ETF, or state utility (CEB/water). Reply ONLY with "NO" for cooking/recipes, sports, entertainment, shopping, coding, gibberish, or anything else.',
              },
              { role: "user", content: cleanTopic },
            ],
            temperature: 0,
            max_completion_tokens: 32,
          });
          const verdict = (check.choices?.[0]?.message?.content || "")
            .replace(/<think>[\s\S]*?<\/think>/gi, "")
            .trim()
            .toUpperCase();
          if (verdict.includes("YES") && !verdict.includes("NO")) {
            isGovTopic = true;
          }
        } catch {
          isGovTopic = false;
        }
      }

      if (!isGovTopic) {
        const invalidMsg: Record<Language, string> = {
          en: "⚠️ Invalid query. GovGuide only assists with official Sri Lankan government and public services (such as NIC, Passport, Birth Certificate, Driving License, or Land Registry). Please ask about a government service.",
          si: "⚠️ වලංගු නොවන සෙවුමකි. GovGuide සහාය දක්වන්නේ ශ්‍රී ලංකා රජයේ නිල සේවාවන් (උදා: ජාතික හැඳුනුම්පත, විදේශ ගමන් බලපත්‍රය, උප්පැන්න සහතික, රියදුරු බලපත්‍ර) සඳහා පමණි. කරුණාකර රජයේ සේවාවක් පිළිබඳව විමසන්න.",
          ta: "⚠️ செல்லுபடியாகாத தேடல். GovGuide இலங்கை அரசாங்கத்தின் அதிகாரப்பூர்வ சேவைகளுக்கு (NIC, கடவுச்சீட்டு, பிறப்புச் சான்றிதழ், சாரதி அனுமதிப்பத்திரம் போன்றவை) மட்டுமே உதவுகிறது. தயவுசெய்து அரசாங்க சேவை குறித்து கேட்கவும்.",
        };

        return NextResponse.json({
          answer: invalidMsg[language] || invalidMsg.en,
          translations: invalidMsg,
          status: "invalid_topic",
          grounded: false,
          matchedServiceIds: [],
          checklistItems: [],
          steps: [],
          feesSummary: "",
          processingTime: "",
          citations: [],
          suggestHotline1919: false,
          mode: "invalid-topic",
        });
      }

      const notInDirectoryMsg: Record<Language, string> = {
        en: "We don't have a verified guide for this service in our directory yet. You can use the Homepage Search Bar to search official Sri Lankan government sources and add it to the community explored list.",
        si: "මෙම සේවාව පිළිබඳ තහවුරු කළ මාර්ගෝපදේශයක් තවම අපගේ නාමාවලියට ඇතුළත් වී නොමැත. මුල් පිටුවේ ඇති Search Bar එක භාවිතා කර නිල රජයේ මූලාශ්‍ර හරහා එම සේවාව සොයා එක් කර ගත හැක.",
        ta: "இந்த சேவைக்கான சரிபார்க்கப்பட்ட வழிகாட்டி இன்னும் எமது பட்டியலில் இல்லை. முகப்புப் பக்கத்தில் உள்ள தேடல் பட்டியைப் (Search Bar) பயன்படுத்தி அதிகாரப்பூர்வ அரசாங்கத் தளங்களிலிருந்து இதனைத் தேடிச் சேர்க்கலாம்.",
      };

      return NextResponse.json({
        answer: notInDirectoryMsg[language] || notInDirectoryMsg.en,
        translations: notInDirectoryMsg,
        status: "not_in_directory",
        suggestedQuery: cleanTopic || message,
        grounded: false,
        matchedServiceIds: [],
        checklistItems: [],
        steps: [],
        feesSummary: "",
        processingTime: "",
        citations: [],
        suggestHotline1919: true,
        mode: "not-in-directory",
      });
    }

    const liveSearchResults = await searchGoogleSerperForChat(
      `${matchedService.title.en} ${message}`
    );

    const searchSnippets = liveSearchResults
      .map(
        (r: { title?: string; link?: string; snippet?: string }, i: number) =>
          `${i + 1}. ${r.title} (${r.link}): ${r.snippet}`
      )
      .join("\n");

    const historyText = history
      .slice(-4)
      .map((h) => `${h.role === "user" ? "User" : "Assistant"}: ${h.text}`)
      .join("\n");

    const systemPrompt = `You are GovGuide, an expert Sri Lankan Government Services AI Analyst.
Analyze BOTH our verified service record AND the live Google (.gov.lk) search results to answer the user's exact question thoroughly in ALL THREE official languages of Sri Lanka simultaneously: English ("en"), Sinhala ("si"), and Tamil ("ta").

RULES:
1. Return ONLY a valid JSON object (no markdown fences outside JSON) with exact keys: "en", "si", "ta".
2. Each value ("en", "si", "ta") must be a complete, well-structured Markdown guide directly answering the user's exact question (including edge cases like lost licence police complaint, special documents, fees, and steps).
3. Use natural, official Sri Lankan government Sinhala (e.g. පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව, මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව, පොලිස් පැමිණිලි පිටපත) and Tamil. Keep form codes (e.g. MTA 30/2) and .gov.lk URLs intact.
4. Keep formatting concise and clean using **bold** headings and bullet points (- item).`;

    const userPrompt = `Conversation History:
${historyText}

User's Exact Question: "${message}"

Verified Service Record (${matchedService.title.en}):
${JSON.stringify(matchedService, null, 2)}

Live Google Search Results (.gov.lk):
${searchSnippets || "No extra web snippets returned."}`;

    let translations: Record<Language, string> = {
      en: matchedService.summary?.en || "",
      si: matchedService.summary?.si || matchedService.summary?.en || "",
      ta: matchedService.summary?.ta || matchedService.summary?.en || "",
    };

    for (const model of MODELS) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.2,
          max_completion_tokens: 4096,
        });
        const raw = (completion.choices?.[0]?.message?.content || "")
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .replace(/^```json\s*/i, "")
          .replace(/```$/i, "")
          .trim();

        const parsed = JSON.parse(raw) as Partial<Record<Language, string>>;
        if (parsed.en && parsed.si && parsed.ta) {
          translations = {
            en: parsed.en.trim(),
            si: parsed.si.trim(),
            ta: parsed.ta.trim(),
          };
          break;
        }
      } catch (err) {
        console.error(`Chat trilingual model ${model} failed:`, err);
      }
    }

    const isFollowUpEdgeCase =
      /\b(other|another|else|alternative|exception|exempt|special|more|different|what if)\b/i.test(
        message
      );

    const checklistItems = isFollowUpEdgeCase
      ? []
      : [
          ...matchedService.required_documents.originals.map((d) => ({
            id: d.id,
            label: d.label[language] || d.label.en,
            labels: {
              en: d.label.en,
              si: d.label.si || d.label.en,
              ta: d.label.ta || d.label.en,
            },
            category: "original" as const,
            serviceId: matchedService!.id,
          })),
          ...matchedService.required_documents.certified_photocopies.map((d) => ({
            id: d.id,
            label: d.label[language] || d.label.en,
            labels: {
              en: d.label.en,
              si: d.label.si || d.label.en,
              ta: d.label.ta || d.label.en,
            },
            category: "certified_copy" as const,
            serviceId: matchedService!.id,
          })),
        ];

    const citations = liveSearchResults
      .slice(0, 3)
      .filter((r: { link?: string }) => r.link)
      .map((r: { title?: string; link?: string }) => ({
        title: r.title || "Official .gov.lk Source",
        url: r.link!,
      }));

    if (citations.length === 0 && matchedService.official_portal_url) {
      citations.push({
        title:
          matchedService.department?.[language] ||
          matchedService.department?.en ||
          "Official Portal",
        url: matchedService.official_portal_url,
      });
    }

    return NextResponse.json({
      answer: translations[language] || translations.en,
      translations,
      language,
      grounded: true,
      matchedServiceIds: [matchedService.id],
      checklistItems,
      steps: [],
      feesSummary: "",
      processingTime: "",
      citations,
      suggestHotline1919: false,
      mode: "ai-trilingual-instant",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process service query." },
      { status: 500 }
    );
  }
}
