import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const SYSTEM_PROMPT = `You are a Sri Lankan Divisional Secretariat (DS Office / ප්‍රාදේශීය ලේකම් කාර්යාලය) directory assistant.
ACCEPT any Sri Lankan city, town, village, district, or Divisional Secretariat name (such as "Hali-Ela", "Haliela", "Kuliyapitiya", "Kurunegala", "Kandy", "Matara", "Jaffna", "Wattala", "Gampaha", etc.) and fix minor spelling/spacing errors automatically.
ONLY return {"valid": false} if the query is clearly NOT a Sri Lankan place or office (e.g. "pizza", "football", "New York", "asdfgh").

If valid, return ONLY a JSON object in this exact shape:
{
  "valid": true,
  "office": {
    "id": "ds-<slug>",
    "division": {
      "en": "<Official Name> Divisional Secretariat",
      "si": "<Sinhala name> ප්‍රාදේශීය ලේකම් කාර්යාලය",
      "ta": "<Tamil name> பிரதேச செயலகம்"
    },
    "district": "<Exact Sri Lankan District name e.g. Badulla>",
    "province": "<Exact Sri Lankan Province name e.g. Uva>",
    "phone": "<Verified landline phone or '1919 (GIC)'>",
    "address": "<Verified street/town address in Sri Lanka>"
  }
}`;

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = (body.query || "").trim();

    if (query.length < 2 || query.length > 80) {
      return NextResponse.json({ valid: false });
    }

    const serperKey = process.env.SERPER_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;
    const geminiKey =
      process.env.GEMINI_API_KEY || process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    let searchContext = "";
    if (serperKey) {
      try {
        const serperRes = await fetch("https://serper.dev", {
          method: "POST",
          headers: {
            "X-API-KEY": serperKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: `"${query}" "Divisional Secretariat" Sri Lanka`,
            gl: "lk",
            num: 6,
          }),
          cache: "no-store",
        });

        if (serperRes.ok) {
          const data = (await serperRes.json()) as {
            organic?: Array<{ title?: string; snippet?: string }>;
            knowledgeGraph?: { title?: string; address?: string; phone?: string };
          };
          searchContext = JSON.stringify({
            knowledgeGraph: data.knowledgeGraph || null,
            organic: (data.organic || []).slice(0, 6),
          });
        }
      } catch {}
    }

    let rawJson = "";

    // 1. Try Groq models
    if (groqKey) {
      const groq = new Groq({ apiKey: groqKey });
      for (const model of ["llama-3.3-70b-versatile", "llama-3.1-8b-instant"]) {
        try {
          const completion = await groq.chat.completions.create({
            model,
            temperature: 0.1,
            response_format: { type: "json_object" },
            messages: [
              { role: "system", content: SYSTEM_PROMPT },
              {
                role: "user",
                content: `Query: "${query}"\nSearch Context: ${searchContext || "None"}`,
              },
            ],
          });
          rawJson = (completion.choices[0]?.message?.content || "").trim();
          if (rawJson) break;
        } catch {}
      }
    }

    // 2. Fallback to Gemini if Groq is busy or rate-limited
    if (!rawJson && geminiKey) {
      try {
        const gRes = await fetch(
          `https://googleapis.com{geminiKey}`,
          {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              contents: [
                {
                  parts: [
                    {
                      text: `${SYSTEM_PROMPT}\n\nQuery: "${query}"\nSearch Context: ${searchContext || "None"}`,
                    },
                  ],
                },
              ],
              generationConfig: {
                temperature: 0.1,
                responseMimeType: "application/json",
              },
            }),
          }
        );
        if (gRes.ok) {
          const gData = await gRes.json();
          rawJson = (
            gData?.candidates?.[0]?.content?.parts?.[0]?.text || ""
          ).trim();
        }
      } catch {}
    }

    if (!rawJson) {
      return NextResponse.json(
        { error: "AI service temporarily busy, please try again" },
        { status: 500 }
      );
    }

    const cleaned = rawJson.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as {
      valid?: boolean;
      office?: {
        id?: string;
        division?: { en: string; si: string; ta: string };
        district?: string;
        province?: string;
        phone?: string;
        address?: string;
      };
    };

    if (!parsed.valid || !parsed.office?.division?.en) {
      return NextResponse.json({ valid: false });
    }

    const slug = parsed.office.division.en
      .toLowerCase()
      .replace(/divisional secretariat/gi, "")
      .replace(/[^a-z0-9]/g, "");

    const mapsUrl =
      "https://google.com" +
      encodeURIComponent(
        `${parsed.office.division.en}, ${parsed.office.district || ""}, Sri Lanka`
      );

    return NextResponse.json({
      valid: true,
      office: {
        id: `ds-${slug}`,
        division: parsed.office.division,
        district: parsed.office.district || "Badulla",
        province: parsed.office.province || "Uva",
        phone: parsed.office.phone || "1919 (GIC)",
        address: parsed.office.address || `${parsed.office.division.en}, Sri Lanka`,
        mapsUrl,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "AI service temporarily busy, please try again" },
      { status: 500 }
    );
  }
}
