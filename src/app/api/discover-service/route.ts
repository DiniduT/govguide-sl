import { notifyAdminNewService } from "@/lib/sendAdminEmail";
import { NextResponse } from "next/server";
import Groq from "groq-sdk";
import { findExistingService } from "@/lib/pendingServices";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3-32b",
  "openai/gpt-oss-20b",
];

function isGibberishQuery(raw: string): boolean {
  const cleaned = raw.trim();
  if (cleaned.length < 3) return true;
  if (/(.)\1{3,}/i.test(cleaned)) return true;

  const lettersOnly = cleaned.replace(/[^a-zA-Z]/g, "");
  if (lettersOnly.length >= 4 && !/[aeiouy]/i.test(lettersOnly)) {
    return true;
  }

  const alphaNum = cleaned.replace(/[^a-zA-Z0-9\u0D80-\u0DFF\u0B80-\u0BFF]/g, "");
  if (alphaNum.length < 3) return true;

  return false;
}

function cleanAndParseJson(raw: string) {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const start = withoutThink.indexOf("{");
  const end = withoutThink.lastIndexOf("}");
  if (start === -1 || end === -1) {
    throw new Error("Model did not return valid JSON");
  }
  return JSON.parse(withoutThink.slice(start, end + 1));
}

async function runGroqWithFallback(systemPrompt: string, userPrompt: string) {
  let lastError: unknown = null;
  for (const model of MODELS) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.2,
        max_completion_tokens: 8192,
      });
      const text = completion.choices?.[0]?.message?.content || "";
      if (text) return cleanAndParseJson(text);
    } catch (err) {
      lastError = err;
      console.error(`Model ${model} failed:`, err);
    }
  }
  throw lastError || new Error("All Groq models failed");
}

async function searchGoogleSerper(query: string) {
  if (!process.env.SERPER_API_KEY) {
    throw new Error("SERPER_API_KEY is missing in .env.local");
  }

  const queries = [
    `${query} Sri Lanka application form number procedure required documents site:gov.lk`,
    `${query} Sri Lanka ministry department downloads forms fees`,
  ];

  const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";

  const results = await Promise.all(
    queries.map(async (q) => {
      const res = await fetch(serperEndpoint, {
        method: "POST",
        headers: {
          "X-API-KEY": process.env.SERPER_API_KEY!,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ q, gl: "lk", num: 6 }),
      });
      if (!res.ok) return { organic: [] };
      return res.json();
    })
  );

  const organic = results.flatMap((r) => r.organic || []);
  const answerBoxes = results
    .map((r) => r.answerBox?.snippet || r.answerBox?.answer || "")
    .filter(Boolean);

  const cleanLinks = organic.filter((item: { link?: string }) => {
    const url = (item.link || "").toLowerCase();
    if (!url.startsWith("http")) return false;
    if (url.includes("/procurement/") || url.includes("/tender/")) return false;
    return true;
  });

  return { answerBoxes, cleanLinks };
}

function isBadDownloadUrl(url: string) {
  if (!url || !url.startsWith("http")) return true;
  const lower = url.toLowerCase();
  if (lower.endsWith(".pdf") || lower.endsWith(".doc") || lower.endsWith(".docx")) return true;
  if (lower.includes("/procurement/") || lower.includes("/tender/")) return true;
  return false;
}

export async function POST(req: Request) {
  try {
    const { query, existingTitles } = (await req.json()) as {
      query?: string;
      existingTitles?: Array<{ id: string; title: string }>;
    };
    if (!query || isGibberishQuery(query)) {
      return NextResponse.json(
        {
          error:
            "Invalid search query. Please enter a valid Sri Lankan government service or procedure (e.g., Passport Renewal, Police Entry, Timber Permit).",
        },
        { status: 400 }
      );
    }

    const existingBeforeSearch = findExistingService(query.trim());
    if (existingBeforeSearch) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        location: existingBeforeSearch.location,
        service: existingBeforeSearch.service,
      });
    }

    // 1. Real Google Search via Serper
    const { answerBoxes, cleanLinks } = await searchGoogleSerper(query);

    const verifiedUrlsList = cleanLinks
      .slice(0, 8)
      .map((item: { link?: string }) => item.link)
      .filter(Boolean) as string[];

    const searchContext = `
GOOGLE ANSWER BOXES:
${answerBoxes.join("\n")}

VERIFIED GOOGLE SEARCH RESULTS (SRI LANKA):
${cleanLinks
  .slice(0, 8)
  .map(
    (item: { title?: string; link?: string; snippet?: string }, i: number) =>
      `${i + 1}. Title: ${item.title}\n   URL: ${item.link}\n   Snippet: ${item.snippet}`
  )
  .join("\n\n")}
`;

    const existingTitlesContext =
      Array.isArray(existingTitles) && existingTitles.length > 0
        ? `\nEXISTING SERVICES IN DIRECTORY (if the user's query matches one of these EXACTLY in intent, set "matched_existing_id" to that service's id):\n${existingTitles
            .slice(0, 80)
            .map((e) => `- ${e.id}: ${e.title}`)
            .join("\n")}\n`
        : "";

    // 2. Extract Deep, Verified Trilingual JSON via Groq
    const systemPrompt = `You are a Sri Lankan Government & Public Procedure Expert. Output ONLY a single valid JSON object (no markdown fences, no commentary).
STRICT GATEKEEPER & INTENT RULES:
1. VALIDITY ("is_valid_gov_service"): Set "is_valid_gov_service": true for ALL legitimate citizen interactions with Sri Lankan government institutions, including:
   - Citizen Procedures / Complaints / Reports: Filing a Police Entry / Police Complaint / Lost Item Report (Sri Lanka Police, CIB / Information Book, telligp.police.lk / 119), Court / Legal / Grama Niladhari / DS Office procedures.
   - Permits, Licenses, Certificates, Welfare, Utilities (CEB, LECO, NWSDB), Transport (DMT), Health, and Education services.
   - If the query is gibberish (like "dgjjjn"), random letters, commercial shopping, sports, food recipes, or unrelated to Sri Lankan public/government services or procedures, return ONLY:
     { "is_valid_gov_service": false, "reason": "Not a valid Sri Lankan government service or procedure." }
2. CRITICAL INTENT DISTINCTION (Police Entry vs Police Clearance):
   - If the user asks about filing a "police entry", "police complaint", "police report", or "lost item entry", generate a guide specifically for "Filing a Police Entry / Complaint at Sri Lanka Police" (visiting nearest Police Station with NIC, recording statement in the Information Book / CIB, obtaining the certified entry receipt/reference number, or online reporting via Sri Lanka Police portals / 119). NEVER misclassify it as "Police Clearance Certificate".
3. DEDUPLICATION ("matched_existing_id"):
   - Check EXISTING SERVICES IN DIRECTORY below. If the user's query is clearly the SAME service/intent as an existing entry (for example "Police Clearance" when "Police Clearance Certificate" exists), return ONLY:
     { "is_valid_gov_service": true, "matched_existing_id": "<exact existing id>" }
   - Do NOT set "matched_existing_id" if the intent is different (e.g., "Police Entry" is NOT "Police Clearance Certificate").
4. Normalize the service title into a complete, clear, official Sri Lankan service/procedure name (4 to 8 words) in English (en), Sinhala (si), and Tamil (ta).
5. REQUIRED FORMS: List exact statutory Form Code(s) / Reference Book (e.g., Information Book / CIB Entry Receipt if applicable) and Form Name(s).
6. STRICT URL RULE: Both "downloads_page_url" and "official_portal_url" MUST be chosen strictly from the exact URLs listed in VERIFIED GOOGLE SEARCH RESULTS above (and must NOT end in .pdf).
7. DOCUMENTS: Provide 4 to 8 specific real documents split into "originals" and "photocopies" in en, si, and ta.
8. STEPS: Provide 5 to 6 detailed step objects in "step_by_step_process", each with a distinct "office" heading and 2-3 sentence "instruction" in en, si, and ta.`;

    const userPrompt = `User searched for: "${query}"
${existingTitlesContext}
Verified Google Search Context:
${searchContext}

Return a JSON object with this EXACT structure (or {"is_valid_gov_service": false, "reason": "..."} if invalid):
{
  "is_valid_gov_service": true,
  "id": "kebab-case-slug",
  "category": "identity-civil | vehicles | business-tax | land-utilities | welfare-education | health-environment | employment-legal | or-new-kebab-case-category",
  "raw_user_query": "${query.replace(/"/g, '\\"')}",
  "title": { "en": "...", "si": "...", "ta": "..." },
  "department": { "en": "...", "si": "...", "ta": "..." },
  "summary": { "en": "...", "si": "...", "ta": "..." },
  "required_documents": {
    "originals": { "en": ["..."], "si": ["..."], "ta": ["..."] },
    "photocopies": { "en": ["..."], "si": ["..."], "ta": ["..."] }
  },
  "step_by_step_process": [
    {
      "step": 1,
      "office": { "en": "Specific Office / Stage 1", "si": "1 වන පියවරේ අදාළ කාර්යාලය", "ta": "படி 1 அலுவலகம் / நிலை" },
      "instruction": { "en": "Step 1: ...", "si": "පියවර 1: ...", "ta": "படி 1: ..." }
    }
  ],
  "official_fees_lkr": { "en": ["..."], "si": ["..."], "ta": ["..."] },
  "estimated_processing_time": { "en": "...", "si": "...", "ta": "..." },
  "downloads_section": {
    "section_title": { "en": "...", "si": "...", "ta": "..." },
    "downloads_page_url": "MUST be one of the exact URLs from VERIFIED GOOGLE SEARCH RESULTS above",
    "required_forms": [
      {
        "form_name": { "en": "...", "si": "...", "ta": "..." },
        "form_code": "Exact Form Code"
      }
    ]
  },
  "online_service": {
    "is_available": false,
    "online_url": "",
    "portal_name": { "en": "", "si": "", "ta": "" },
    "online_steps": {
      "en": [],
      "si": [],
      "ta": []
    }
  },
  "official_portal_url": "MUST be one of the exact URLs from VERIFIED GOOGLE SEARCH RESULTS above",
  "last_verified_date": "${new Date().toISOString().split("T")[0]}"
}`;

    const serviceData = await runGroqWithFallback(systemPrompt, userPrompt);

    if (serviceData?.is_valid_gov_service === false) {
      return NextResponse.json(
        {
          error:
            "Not a valid Sri Lankan government service or procedure. GovGuide only supports official public services and procedures.",
        },
        { status: 400 }
      );
    }

    if (serviceData?.matched_existing_id) {
      return NextResponse.json({
        success: true,
        alreadyExists: true,
        matchedId: String(serviceData.matched_existing_id),
      });
    }

    delete serviceData.is_valid_gov_service;

    // 3. Enforce Real Verified URL
    const nonPdfSearchUrls = verifiedUrlsList.filter((u) => !isBadDownloadUrl(u));
    const fallbackRealUrl = nonPdfSearchUrls[0] || "https://gic.gov.lk";

    const aiDownloadUrl = serviceData?.downloads_section?.downloads_page_url || "";
    const isDownloadUrlFromSearch = verifiedUrlsList.some(
      (u) => u.replace(/\/+$/, "") === aiDownloadUrl.replace(/\/+$/, "")
    );
    if (isBadDownloadUrl(aiDownloadUrl) || !isDownloadUrlFromSearch) {
      serviceData.downloads_section.downloads_page_url = fallbackRealUrl;
    }

    const aiPortalUrl = serviceData?.official_portal_url || "";
    const isPortalUrlFromSearch = verifiedUrlsList.some(
      (u) => u.replace(/\/+$/, "") === aiPortalUrl.replace(/\/+$/, "")
    );
    if (isBadDownloadUrl(aiPortalUrl) || !isPortalUrlFromSearch) {
      serviceData.official_portal_url = fallbackRealUrl;
    }

    const forms = serviceData?.downloads_section?.required_forms || [];
    if (
      forms.length === 0 ||
      forms.some((f: { form_code?: string }) => (f.form_code || "").toLowerCase() === "official form")
    ) {
      throw new Error("AI failed to extract exact statutory form names. Please retry.");
    }

    // Normalize required_documents
    const toDocArray = (
      raw: unknown,
      prefix: string
    ): Array<{ id: string; label: { en: string; si: string; ta: string } }> => {
      if (Array.isArray(raw)) return raw;
      if (raw && typeof raw === "object") {
        const obj = raw as { en?: string[]; si?: string[]; ta?: string[] };
        const enList = Array.isArray(obj.en) ? obj.en : [];
        return enList.map((text, idx) => ({
          id: `${serviceData.id || "svc"}-${prefix}-${idx + 1}`,
          label: {
            en: text,
            si: obj.si?.[idx] || text,
            ta: obj.ta?.[idx] || text,
          },
        }));
      }
      return [];
    };

    const origRaw = serviceData?.required_documents?.originals;
    const copyRaw =
      serviceData?.required_documents?.certified_photocopies ??
      serviceData?.required_documents?.photocopies;
    serviceData.required_documents = {
      originals: toDocArray(origRaw, "orig"),
      certified_photocopies: toDocArray(copyRaw, "copy"),
      photo_specifications: serviceData?.required_documents?.photo_specifications || {
        en: "Check official portal",
        si: "නිල වෙබ් අඩවිය බලන්න",
        ta: "அதிகாரப்பூர்வ தளத்தைப் பார்க்கவும்",
      },
    };

    if (Array.isArray(serviceData.step_by_step_process)) {
      serviceData.step_by_step_process = serviceData.step_by_step_process.map(
        (item: {
          step?: number;
          office?: { en?: string; si?: string; ta?: string } | string;
          instruction?: { en?: string; si?: string; ta?: string } | string;
        }, idx: number) => {
          const officeObj =
            typeof item.office === "object" && item.office !== null
              ? {
                  en: item.office.en || `Stage ${idx + 1}`,
                  si: item.office.si || item.office.en || `පියවර ${idx + 1}`,
                  ta: item.office.ta || item.office.en || `படி ${idx + 1}`,
                }
              : {
                  en: String(item.office || `Stage ${idx + 1}`),
                  si: String(item.office || `පියවර ${idx + 1}`),
                  ta: String(item.office || `படி ${idx + 1}`),
                };

          const instObj =
            typeof item.instruction === "object" && item.instruction !== null
              ? {
                  en: item.instruction.en || "",
                  si: item.instruction.si || item.instruction.en || "",
                  ta: item.instruction.ta || item.instruction.en || "",
                }
              : {
                  en: String(item.instruction || ""),
                  si: String(item.instruction || ""),
                  ta: String(item.instruction || ""),
                };

          return {
            step: item.step || idx + 1,
            office: officeObj,
            instruction: instObj,
          };
        }
      );
    }

    if (
      serviceData.official_fees_lkr &&
      !Array.isArray(serviceData.official_fees_lkr.en)
    ) {
      serviceData.official_fees_lkr = {
        en: [String(serviceData.official_fees_lkr.en || "")],
        si: [String(serviceData.official_fees_lkr.si || serviceData.official_fees_lkr.en || "")],
        ta: [String(serviceData.official_fees_lkr.ta || serviceData.official_fees_lkr.en || "")],
      };
    }

    await notifyAdminNewService({
      titleEn: serviceData.title?.en || query,
      titleSi: serviceData.title?.si,
      department: serviceData.department?.en,
      userQuery: query,
    });

    return NextResponse.json({ success: true, service: serviceData });
  } catch (error: unknown) {
    console.error("Discover Service Error:", error);
    const message = error instanceof Error ? error.message : "Failed to discover service details";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
