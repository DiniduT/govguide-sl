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

    const groqKey = process.env.GROQ_API_KEY;
    const serperKey = process.env.SERPER_API_KEY;

    let searchSnippet = "";
    if (serperKey) {
      try {
        const serperEndpoint = ["https://", "google.", "serper.dev", "/search"].join("");
        const sRes = await fetch(serperEndpoint, {
          method: "POST",
          headers: {
            "X-API-KEY": serperKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: `"${query}" Sri Lanka government administrative meaning definition`,
            gl: "lk",
            num: 4,
          }),
          cache: "no-store",
        });
        if (sRes.ok) {
          const sData = (await sRes.json()) as {
            organic?: Array<{ title?: string; snippet?: string }>;
          };
          searchSnippet = (sData.organic || [])
            .map((o) => `${o.title}: ${o.snippet}`)
            .join("\n");
        }
      } catch {
        // Continue with Groq knowledge
      }
    }

    if (!groqKey) {
      return NextResponse.json(
        { error: "GROQ_API_KEY missing" },
        { status: 500 }
      );
    }

    const groq = new Groq({ apiKey: groqKey });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.15,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are an expert Sri Lankan Public Administration & Legal Terminology Glossary assistant.
Given a user query (even if slightly misspelled, such as "comitee" -> "Committee", "grama" -> "Grama Niladhari", "consular" -> "Consular Attestation", "gazete" -> "Gazette", "samurdhi", "aswesuma", "folio", "registrar", "circular", "minute", "vouchers", etc.):
1. Automatically correct minor spelling mistakes in the term name.
2. Explain its exact, practical meaning and role in Sri Lankan government offices, legal procedures, or public administration in clear, helpful English, Sinhala, and Tamil.
3. ONLY return {"valid": false} if the input is total gibberish (e.g. "asdfgh", "123456") or completely unrelated profanity.

Return ONLY valid JSON in this exact format:
{
  "valid": true,
  "entry": {
    "term": {
      "en": "<Corrected Official English Term>",
      "si": "<Sinhala Term>",
      "ta": "<Tamil Term>"
    },
    "meaning": {
      "en": "<Clear 1-2 sentence explanation in Sri Lankan government context>",
      "si": "<පැහැදිලි සිංහල අර්ථය (වාක්‍ය 1-2 කින්)>",
      "ta": "<தெளிவான தமிழ் விளக்கம் (1-2 வாக்கியங்களில்)>"
    }
  }
}`,
        },
        {
          role: "user",
          content: `Term Query: "${query}"\nContext: ${searchSnippet || "None"}`,
        },
      ],
    });

    const raw = (completion.choices[0]?.message?.content || "").trim();
    const cleaned = raw
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();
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
  } catch (err) {
    return NextResponse.json(
      { error: err instanceof Error ? err.message : "Glossary lookup failed" },
      { status: 500 }
    );
  }
}
