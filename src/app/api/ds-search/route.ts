import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  "openai/gpt-oss-120b",
  "qwen/qwen3-32b",
  "openai/gpt-oss-20b",
];

function buildMapsSearchUrl(placeText: string): string {
  const u = new URL("https://google.com");
  u.pathname = "/maps/search/";
  u.searchParams.set("api", "1");
  u.searchParams.set("query", placeText);
  return u.toString();
}

export async function POST(request: Request) {
  try {
    const body = (await request.json()) as { query?: string };
    const query = (body.query || "").trim();

    if (query.length < 2 || query.length > 80) {
      return NextResponse.json({ valid: false });
    }

    if (!process.env.GROQ_API_KEY) {
      return NextResponse.json(
        { error: "AI service temporarily busy, please try again" },
        { status: 500 }
      );
    }

    let searchContext = "";
    if (process.env.SERPER_API_KEY) {
      try {
        const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
        const serperRes = await fetch(serperEndpoint, {
          method: "POST",
          headers: {
            "X-API-KEY": process.env.SERPER_API_KEY,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: `${query} Divisional Secretariat Sri Lanka phone address`,
            gl: "lk",
            num: 6,
          }),
          cache: "no-store",
        });

        if (serperRes.ok) {
          const data = (await serperRes.json()) as {
            organic?: Array<{
              title?: string;
              link?: string;
              snippet?: string;
            }>;
            knowledgeGraph?: {
              title?: string;
              address?: string;
              phone?: string;
            };
          };
          searchContext = JSON.stringify({
            knowledgeGraph: data.knowledgeGraph || null,
            organic: (data.organic || []).slice(0, 6),
          });
        }
      } catch {}
    }

const systemPrompt = `You are a strictly factual Sri Lankan Divisional Secretariat (DS Office / ප්‍රාදේශීය ලේකම් කාර්යාලය) directory assistant.
CRITICAL RULES:
1. STRICTLY rely on the provided Google Search Context and verified Sri Lankan administrative geography (331 DS divisions across 25 districts).
2. If the user searches a sub-town or village (e.g., "Taldena" -> belongs to Soranathota Divisional Secretariat in Badulla District; "Hali-Ela" -> Hali-Ela Divisional Secretariat in Badulla District; "Meegahakiuwla" -> Meegahakivula Divisional Secretariat in Badulla District), return its ACTUAL official Divisional Secretariat and EXACT District (e.g., "Badulla", NOT "Monaragala").
3. NEVER invent placeholder phone numbers like "055-2222222" or "011-1111111". Only include a real landline phone number found in the Search Context or verified records; otherwise return "1919 (GIC)".
4. ONLY return {"valid": false} if the query is clearly NOT a Sri Lankan place or DS division.

Return ONLY valid JSON:
{
  "valid": true,
  "office": {
    "id": "ds-<canonical-slug>",
    "division": {
      "en": "<Official Name> Divisional Secretariat",
      "si": "<Sinhala name> ප්‍රාදේශීය ලේකම් කාර්යාලය",
      "ta": "<Tamil name> பிரதேச செயலகம்"
    },
    "district": "<Exact Verified Sri Lankan District>",
    "province": "<Exact Verified Sri Lankan Province>",
    "phone": "<Verified Landline Number or '1919 (GIC)'>",
    "address": "<Verified Address in Sri Lanka>"
  }
}`;

    const userPrompt = `Query: "${query}"\nSearch Context: ${searchContext || "None"}`;

    let raw = "";
    for (const model of MODELS) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: userPrompt },
          ],
          temperature: 0.1,
          max_completion_tokens: 1024,
        });
        const text = (completion.choices?.[0]?.message?.content || "")
          .replace(/<think>[\s\S]*?<\/think>/gi, "")
          .trim();
        if (text) {
          raw = text;
          break;
        }
      } catch {}
    }

    if (!raw) {
      return NextResponse.json(
        { error: "AI service temporarily busy, please try again" },
        { status: 500 }
      );
    }

    const jsonMatch = raw.match(/\{[\s\S]*\}/);
    const cleaned = (jsonMatch ? jsonMatch[0] : raw).trim();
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
      .replace(/divisional secretariat|ds office/gi, "")
      .replace(/[^a-z0-9]/g, "");

    const mapsUrl = buildMapsSearchUrl(
      `${parsed.office.division.en}, ${parsed.office.district || ""}, Sri Lanka`
    );

    return NextResponse.json({
      valid: true,
      office: {
        id: `ds-${slug}`,
        division: parsed.office.division,
        district: parsed.office.district,
        province: parsed.office.province,
        phone: parsed.office.phone || "1919 (GIC)",
        address:
          parsed.office.address ||
          `${parsed.office.division.en}, ${parsed.office.district}, Sri Lanka`,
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
