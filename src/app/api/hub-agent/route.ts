import { NextRequest, NextResponse } from "next/server";
import { generateGroqJson, isGroqConfigured } from "@/lib/groqAi";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      mode?: "faq" | "glossary" | "offices" | "quiz";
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
      const prompt = `You are a Sri Lanka Government Service AI Agent. Define this Sri Lankan official/government term simply in 1-2 sentences for ordinary citizens.
Term: "${query}"

Return ONLY valid JSON:
{
  "is_gov_related": true,
  "term": { "en": "Official Term in English", "si": "Sinhala term", "ta": "Tamil term" },
  "meaning": { "en": "Simple 1-2 sentence meaning in English", "si": "Simple meaning in Sinhala", "ta": "Simple meaning in Tamil" }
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

    if (mode === "quiz") {
      const prompt = `You are a Sri Lanka Government Services Quiz Generator.
STRICT RULE: Only generate quiz questions if the topic is strictly related to Sri Lankan Government Services, Documents (NIC, Passport, Driving License, Birth/Marriage Certificate, Land Deeds, Taxes, Divisional Secretariat, Elections, Public Utilities, .gov.lk portals). If the topic is NOT related to Sri Lankan government services (e.g. movies, sports, general science), set "is_gov_related": false and return empty questions.

Topic: "${query}"

Return ONLY valid JSON:
{
  "is_gov_related": true,
  "questions": [
    {
      "question": { "en": "...", "si": "...", "ta": "..." },
      "options": {
        "en": ["Option A", "Option B", "Option C", "Option D"],
        "si": ["විකල්පය A", "විකල්පය B", "විකල්පය C", "විකල්පය D"],
        "ta": ["விருப்பம் A", "விருப்பம் B", "விருப்பம் C", "விருப்பம் D"]
      },
      "correctIndex": 0,
      "explanation": { "en": "Short 1-sentence reason", "si": "කෙටි පැහැදිලි කිරීම", "ta": "சுருக்கமான விளக்கம்" }
    }
  ]
}`;
      const data = await generateGroqJson(prompt);
      return NextResponse.json({ mode: "quiz", data });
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
