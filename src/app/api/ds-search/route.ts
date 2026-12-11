import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function buildMapsSearchUrl(placeText: string): string {
  const u = new URL("https://google.com");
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

    const serperKey = process.env.SERPER_API_KEY;
    const groqKey = process.env.GROQ_API_KEY;

    let searchContext = "";
    let serperTopHit: {
      title?: string;
      snippet?: string;
      address?: string;
      phone?: string;
    } | null = null;

    if (serperKey) {
      try {
        const serperRes = await fetch("https://serper.dev", {
          method: "POST",
          headers: {
            "X-API-KEY": serperKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: `"${query}" "Divisional Secretariat" Sri Lanka phone address`,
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
          const top = data.organic?.[0];
          if (top || data.knowledgeGraph) {
            serperTopHit = {
              title: data.knowledgeGraph?.title || top?.title,
              snippet: top?.snippet,
              address: data.knowledgeGraph?.address,
              phone: data.knowledgeGraph?.phone,
            };
          }
          searchContext = JSON.stringify({
            knowledgeGraph: data.knowledgeGraph || null,
            organic: (data.organic || []).slice(0, 6),
          });
        }
      } catch {
        // Fallback below
      }
    }

    if (groqKey) {
      try {
        const groq = new Groq({ apiKey: groqKey });
        const completion = await groq.chat.completions.create({
          model: "llama-3.3-70b-versatile",
          temperature: 0.1,
          response_format: { type: "json_object" },
          messages: [
            {
              role: "system",
              content: `You are an authoritative Sri Lankan Divisional Secretariat (DS Office) directory expert.
Given a Sri Lankan town, city, or Divisional Secretariat division name (e.g., "Hali Ela", "Kuliyapitiya", "Kaduwela", "Nallur", "Bandarawela"), identify the EXACT official Divisional Secretariat office in Sri Lanka.
You MUST provide the REAL Sri Lankan District (e.g., "Badulla", "Kurunegala", "Colombo"), the REAL Province (e.g., "Uva", "North Western", "Western"), the actual street/town address, and the real landline telephone number (or from Search Context).
NEVER output "Sri Lanka" as the district or province name.
ONLY return {"valid": false} if the query is clearly NOT a real place or division in Sri Lanka.

Return ONLY valid JSON:
{
  "valid": true,
  "office": {
    "id": "ds-<slug>",
    "division": {
      "en": "<Official Name> Divisional Secretariat",
      "si": "<Sinhala Name> ප්‍රාදේශීය ලේකම් කාර්යාලය",
      "ta": "<Tamil Name> பிரதேச செயலகம்"
    },
    "district": "<Exact Sri Lankan District>",
    "province": "<Exact Sri Lankan Province>",
    "phone": "<Real Landline Number e.g. 055-2294234>",
    "address": "<Real Address in Sri Lanka>",
    "mapsUrl": ""
  }
}`,
            },
            {
              role: "user",
              content: `Query: "${query}"\nGoogle Search Context: ${searchContext || "None"}`,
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

        const safeMapsUrl = buildMapsSearchUrl(
          `${parsed.office.division.en}, ${parsed.office.district || ""}, Sri Lanka`
        );

        return NextResponse.json({
          valid: true,
          office: {
            id:
              parsed.office.id ||
              `ds-${query.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
            division: parsed.office.division,
            district: parsed.office.district || "Colombo",
            province: parsed.office.province || "Western",
            phone: parsed.office.phone || serperTopHit?.phone || "1919 (GIC)",
            address:
              parsed.office.address ||
              serperTopHit?.address ||
              `${parsed.office.division.en}, Sri Lanka`,
            mapsUrl: safeMapsUrl,
          },
        });
      } catch {
        // Fallback below
      }
    }

    if (
      serperTopHit &&
      /divisional secretariat|secretariat|sri lanka/i.test(
        `${serperTopHit.title} ${serperTopHit.snippet}`
      )
    ) {
      const cap = query.charAt(0).toUpperCase() + query.slice(1);
      return NextResponse.json({
        valid: true,
        office: {
          id: `ds-${query.toLowerCase().replace(/[^a-z0-9]+/g, "-")}`,
          division: {
            en: `${cap} Divisional Secretariat`,
            si: `${cap} ප්‍රාදේශීය ලේකම් කාර්යාලය`,
            ta: `${cap} பிரதேச செயலகம்`,
          },
          district: "Sri Lanka",
          province: "Sri Lanka",
          phone: serperTopHit.phone || "1919 (GIC)",
          address: serperTopHit.address || `${cap} Divisional Secretariat, Sri Lanka`,
          mapsUrl: buildMapsSearchUrl(`${cap} Divisional Secretariat Sri Lanka`),
        },
      });
    }

    return NextResponse.json({ valid: false });
  } catch {
    return NextResponse.json({ valid: false });
  }
}
