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
        { error: "AI service temporarily busy, please try again" },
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
            q: `"${query}" "Divisional Secretariat" Sri Lanka`,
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
      } catch {
        // Proceed with Groq even if Serper fails
      }
    }

    const groq = new Groq({ apiKey: groqKey });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.1,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a Sri Lankan Divisional Secretariat (DS Office) directory assistant.
ACCEPT any Sri Lankan city, town, village, district, or Divisional Secretariat name (such as "Kuliyapitiya", "Kurunegala", "Kandy", "Matara", "Jaffna", "Wattala", "Gampaha", etc.) and return its official Divisional Secretariat office details.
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
    "district": "<Sri Lankan District name>",
    "province": "<Sri Lankan Province name>",
    "phone": "<Verified phone or '1919 (GIC)'>",
    "address": "<Verified street/town address in Sri Lanka>",
    "mapsUrl": "https://www.google.com/maps/search/?api=1&query=<URL encoded name + Sri Lanka>"
  }
}`,
        },
        {
          role: "user",
          content: `Query: "${query}"\nSearch Context: ${searchContext || "None"}`,
        },
      ],
    });

    const raw = (completion.choices[0]?.message?.content || "").trim();
    const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
    const parsed = JSON.parse(cleaned) as {
      valid?: boolean;
      office?: {
        id?: string;
        division?: { en: string; si: string; ta: string };
        district?: string;
        province?: string;
        phone?: string;
        address?: string;
        mapsUrl?: string;
      };
    };

    if (!parsed.valid || !parsed.office?.division?.en) {
      return NextResponse.json({ valid: false });
    }

    const fallbackMapsUrl =
      "https://www.google.com/maps/search/?api=1&query=" +
      encodeURIComponent(parsed.office.division.en + " Sri Lanka");

    return NextResponse.json({
      valid: true,
      office: {
        id:
          parsed.office.id ||
          `ds-${query.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
        division: parsed.office.division,
        district: parsed.office.district || "Sri Lanka",
        province: parsed.office.province || "Sri Lanka",
        phone: parsed.office.phone || "1919 (GIC)",
        address: parsed.office.address || `${query}, Sri Lanka`,
        mapsUrl:
          parsed.office.mapsUrl && parsed.office.mapsUrl.startsWith("http")
            ? parsed.office.mapsUrl
            : fallbackMapsUrl,
      },
    });
  } catch {
    return NextResponse.json(
      { error: "AI service temporarily busy, please try again" },
      { status: 500 }
    );
  }
}
