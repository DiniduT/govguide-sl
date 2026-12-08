import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";
import { loadKnowledgeBase } from "@/lib/services";
import { loadPendingServices } from "@/lib/pendingServices";
import type { Language, ServiceRecord } from "@/lib/types";

export const dynamic = "force-dynamic";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3-32b",
  "openai/gpt-oss-20b",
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
  "another", "no", "more", "else", "alternative", "special", "cases",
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

    // 1. Check direct domain match on current message
    let matchedService =
      allServices.find((svc) => hasTrueSubjectMatch(message, svc)) || null;

    // 2. Check conversation history for follow-up questions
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

    // 3. If NOT in our directory, strictly verify if it's a genuine Sri Lankan government service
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
            model: "openai/gpt-oss-120b",
            messages: [
              {
                role: "system",
                content:
                  'You are a strict classifier for a Sri Lankan Government Services portal. Reply ONLY with the single word "YES" if the user query is about an official Sri Lankan government service, civil document, license, permit, tax, state pension/EPF/ETF, or state utility (CEB/water). Reply ONLY with "NO" for cooking/recipes ("make cake"), sports, entertainment, shopping, coding, gibberish, or anything else.',
              },
              { role: "user", content: cleanTopic },
            ],
            temperature: 0,
            max_completion_tokens: 512,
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
          en: "⚠️ Invalid query. GovGuide SL only assists with official Sri Lankan government and public services (such as NIC, Passport, Birth Certificate, Driving License, or Land Registry). Please ask about a government service.",
          si: "⚠️ වලංගු නොවන සෙවුමකි. GovGuide SL සහාය දක්වන්නේ ශ්‍රී ලංකා රජයේ නිල සේවාවන් (උදා: ජාතික හැඳුනුම්පත, විදේශ ගමන් බලපත්‍රය, උප්පැන්න සහතික, රියදුරු බලපත්‍ර) සඳහා පමණි. කරුණාකර රජයේ සේවාවක් පිළිබඳව විමසන්න.",
          ta: "⚠️ செல்லுபடியாகாத தேடல். GovGuide SL இலங்கை அரசாங்கத்தின் அதிகாரப்பூர்வ சேவைகளுக்கு (NIC, கடவுச்சீட்டு, பிறப்புச் சான்றிதழ், சாரதி அனுமதிப்பத்திரம் போன்றவை) மட்டுமே உதவுகிறது. தயவுசெய்து அரசாங்க சேவை குறித்து கேட்கவும்.",
        };

        return NextResponse.json({
          answer: invalidMsg[language] || invalidMsg.en,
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

    // 4. Live Google Search (Serper) + Groq AI Analysis for the exact question & edge cases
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

    const langLabel =
      language === "si"
        ? "Sinhala (සිංහල)"
        : language === "ta"
          ? "Tamil (தமிழ்)"
          : "English";

    const systemPrompt = `You are GovGuide SL, an expert Sri Lankan Government Services AI Analyst.
Analyze BOTH our verified service record AND the live Google (.gov.lk) search results to directly and thoroughly answer the user's exact question in ${langLabel}.
RULES:
1. Do NOT just repeat the basic summary if the user asks a specific follow-up question (such as "are there any other documents?", "is there another process?", special cases, private vs state land, exemptions, furniture transport, urgent processing, or appeals).
2. Directly analyze edge cases, conditional documents (e.g., power of attorney, death certificate/inheritance deed if owner is deceased, surveyor plan, police report, exemption rules for processed furniture or non-restricted timber species), and alternative procedures in Sri Lanka.
3. Use clean formatting with **bold** headings and bullet points (- item).`;

    const userPrompt = `Conversation History:
${historyText}

User's Exact Question: "${message}"

Verified Service Record (${matchedService.title.en}):
${JSON.stringify(matchedService, null, 2)}

Live Google Search Results (.gov.lk):
${searchSnippets || "No extra web snippets returned."}`;

    let analyzedAnswer = "";
    for (const model of MODELS) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.25,
          max_completion_tokens: 2048,
        });
        const raw = completion.choices?.[0]?.message?.content || "";
        analyzedAnswer = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
        if (analyzedAnswer) break;
      } catch (err) {
        console.error(`Chat model ${model} failed:`, err);
      }
    }

    if (!analyzedAnswer) {
      analyzedAnswer =
        matchedService.summary?.[language] || matchedService.summary?.en || "";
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
            category: "original" as const,
            serviceId: matchedService!.id,
          })),
          ...matchedService.required_documents.certified_photocopies.map((d) => ({
            id: d.id,
            label: d.label[language] || d.label.en,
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
      answer: analyzedAnswer,
      grounded: true,
      matchedServiceIds: [matchedService.id],
      checklistItems,
      steps: [],
      feesSummary: "",
      processingTime: "",
      citations,
      suggestHotline1919: false,
      mode: "ai-serper-analyzed",
    });
  } catch (error) {
    console.error("Chat API error:", error);
    return NextResponse.json(
      { error: "Failed to process service query." },
      { status: 500 }
    );
  }
}
