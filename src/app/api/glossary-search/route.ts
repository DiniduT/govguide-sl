import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = (body.query || "").trim();

    if (query.length < 2 || query.length > 80) {
      return NextResponse.json({ valid: false });
    }

    const serperKey = process.env.SERPER_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    if (!groqKey) {
      return NextResponse.json(
        { valid: false, error: "AI search not configured" },
        { status: 500 }
      );
    }

    let searchContext = "";
    if (serperKey) {
      try {
        const serperRes = await fetch("https://google.serper.dev/search", {
          method: "POST",
          headers: {
            "X-API-KEY": serperKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: `"${query}" Sri Lanka government administrative OR legal OR public service meaning`,
            gl: "lk",
            num: 5,
          }),
          cache: "no-store",
        });

        if (serperRes.ok) {
          const data = (await serperRes.json()) as {
            organic?: Array<{
              title?: string;
              snippet?: string;
            }>;
          };
          searchContext = JSON.stringify((data.organic || []).slice(0, 5));
        }
      } catch {
        // Proceed with Groq validation
      }
    }

    const groq = new Groq({ apiKey: groqKey });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      messages: [
        {
          role: "system",
          content: `You are a strict Sri Lankan public service and administrative terminology glossary expert.
Determine whether the user's query is a genuine term related to Sri Lankan government, legal, civic, administrative, or public service terminology (e.g., Gramasevaka, Samurdhi, Deed, NIC, Gazette, Consular, Excise, Kachcheri, Pradeshiya Sabha, Revenue License, Passport, Police Clearance).
STRICT GUARDRAIL:
- If the query is unrelated to Sri Lankan government/legal/public administration (e.g., movies, recipes, celebrities, slang, coding, random gibberish), you MUST return ONLY: {"valid": false}
- If it IS a valid Sri Lankan government/administrative term, return ONLY valid JSON (no markdown fences) in this exact shape:
{
  "valid": true,
  "entry": {
    "term": {
      "en": "<Clear English term>",
      "si": "<Accurate Sinhala term>",
      "ta": "<Accurate Tamil term>"
    },
    "meaning": {
      "en": "<Concise 1-2 sentence explanation in English for Sri Lankan citizens>",
      "si": "<Concise 1-2 sentence explanation in Sinhala>",
      "ta": "<Concise 1-2 sentence explanation in Tamil>"
    }
  }
}`,
        },
        {
          role: "user",
          content: `Term Query: "${query}"\nSearch Context: ${searchContext || "None"}`,
        },
      ],
    });

    const raw = (completion.choices[0]?.message?.content || "").trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as {
      valid?: boolean;
      entry?: {
        term?: { en: string; si: string; ta: string };
        meaning?: { en: string; si: string; ta: string };
      };
    };

    if (!parsed.valid || !parsed.entry?.term?.en || !parsed.entry?.meaning?.en) {
      return NextResponse.json({ valid: false });
    }

    return NextResponse.json({
      valid: true,
      entry: parsed.entry,
    });
  } catch {
    return NextResponse.json({ valid: false });
  }
}
