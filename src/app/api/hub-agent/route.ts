import { NextRequest, NextResponse } from "next/server";
import { generateGroqJson, isGroqConfigured } from "@/lib/groqAi";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode?: "faq" | "glossary" | "offices";
      query?: string;
      language?: "en" | "si" | "ta";
    };

    const mode = body.mode || "faq";
    const query = (body.query || "").trim();

    if (!query || query.length < 2) {
      return NextResponse.json({ error: "Query is too short." }, { status: 400 });
    }

    if (!isGroqConfigured()) {
      return NextResponse.json(
        { error: "AI Agent key is not configured on server." },
        { status: 500 }
      );
    }

    if (mode === "faq") {
      const prompt = `You are a Sri Lanka Government Service AI Agent. Answer this citizen question with a VERY SHORT, clear, accurate 2-sentence answer based on latest official Sri Lankan government (.gov.lk) rules. Do NOT write bullet lists or long essays—only a crisp, direct short answer like a classic FAQ card.
Question: "${query}"

Return ONLY valid JSON:
{
  "is_gov_related": true,
  "q": { "en": "Clean question in English", "si": "Sinhala translation", "ta": "Tamil translation" },
  "a": { "en": "Short 2-sentence answer in English", "si": "Short 2-sentence answer in Sinhala", "ta": "Short 2-sentence answer in Tamil" }
}`;
      const data = await generateGroqJson(prompt);
      return NextResponse.json({ mode: "faq", data });
    }

    if (mode === "glossary") {
      const prompt = `You are a Sri Lanka Official Government Glossary AI Agent.
STRICT RULE: Only accept genuine Sri Lankan government/legal/administrative TERMS, TITLES, CERTIFICATES, or ACRONYMS (e.g. "Affidavit", "Gazette", "Extract", "TIN", "JP", "Power of Attorney", "EPF", "Deed", "Grama Niladhari").
REJECT questions, sentences, or "how-to / lost document" problems (e.g. "Lost Driving Licence", "How to get passport", "What to do if..."). If the input is a question or problem rather than a glossary term, set "is_valid_term": false!

Input: "${query}"

Return ONLY valid JSON:
{
  "is_valid_term": true,
  "term": { "en": "Official Term in English", "si": "Sinhala term", "ta": "Tamil term" },
  "meaning": { "en": "Simple 1-2 sentence definition in English", "si": "Simple definition in Sinhala", "ta": "Simple definition in Tamil" }
}`;
      const data = await generateGroqJson(prompt);
      return NextResponse.json({ mode: "glossary", data });
    }

    if (mode === "offices") {
      const prompt = `You are a Sri Lanka Government Office Directory AI Agent. Provide the latest official details for this Sri Lankan Divisional Secretariat (DS Office), District Secretariat (Kachcheri), or Government Office.
Office query: "${query}"

Return ONLY valid JSON:
{
  "is_gov_related": true,
  "district": "District Name (e.g. Kurunegala, Colombo)",
  "office": "Full Official Office Name",
  "phone": "Official telephone number (e.g. 037-2281235 or 1919)",
  "address": "Town / Street address in Sri Lanka"
}`;
      const data = await generateGroqJson(prompt);
      return NextResponse.json({ mode: "offices", data });
    }

    return NextResponse.json({ error: "Invalid mode" }, { status: 400 });
  } catch (err) {
    console.error("Hub Agent Error:", err);
    return NextResponse.json(
      { error: "Failed to fetch latest update from AI Agent." },
      { status: 500 }
    );
  }
}
