import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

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
        const serperEndpoint = ["https://", "google.", "serper.dev", "/search"].join("");
        const serperRes = await fetch(serperEndpoint, {
          method: "POST",
          headers: {
            "X-API-KEY": serperKey,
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
        // Continue to Groq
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
              content: `You are an authoritative Sri Lankan Divisional Secretariat (DS Office / ප්‍රාදේශීය ලේකම් කාර්යාලය) directory system.
STRICT SCOPE:
- This tool ONLY looks up official **Divisional Secretariat (DS) Offices in Sri Lanka** (among the 331 DS divisions across Sri Lanka's 25 districts).
- Users often make minor spelling or spacing mistakes (e.g., "haliela" -> "Hali-Ela Divisional Secretariat", "kuliyapitya" -> "Kuliyapitiya West Divisional Secretariat", "bandarwela" -> "Bandarawela Divisional Secretariat", "welimda" -> "Welimada Divisional Secretariat"). You MUST automatically recognize and correct minor spelling/spacing errors for real Sri Lankan DS divisions or towns.
- If the user enters a non-DS entity (such as a bank, hospital, police station, school, private shop, foreign city, or random gibberish), you MUST return {"valid": false, "reason": "ONLY_DS_OFFICES"}.

If it matches a real Sri Lankan Divisional Secretariat:
- Return the EXACT official Sri Lankan District (e.g., "Badulla", "Kurunegala", "Kandy", "Colombo") and Province (e.g., "Uva", "North Western", "Central", "Western").
- Return the real Sri Lankan landline phone number (e.g., "055-2294234" for Hali-Ela DS) or "1919 (GIC)" if unknown, and the actual town/road address in Sri Lanka.

Return ONLY valid JSON:
{
  "valid": true,
  "office": {
    "id": "ds-<official-slug>",
    "division": {
      "en": "<Official Corrected Name> Divisional Secretariat",
      "si": "<Sinhala Name> ප්‍රාදේශීය ලේකම් කාර්යාලය",
      "ta": "<Tamil Name> பிரதேச செயலகம்"
    },
    "district": "<Exact Sri Lankan District>",
    "province": "<Exact Sri Lankan Province>",
    "phone": "<Verified Landline Number>",
    "address": "<Actual Address in Sri Lanka>",
    "mapsUrl": ""
  }
}`,
            },
            {
              role: "user",
              content: `User Input: "${query}"\nGoogle Search Context: ${searchContext || "None"}`,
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
          reason?: string;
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
          return NextResponse.json({
            valid: false,
            reason: parsed.reason || "ONLY_DS_OFFICES",
          });
        }

        const safeMapsUrl = buildMapsSearchUrl(
          `${parsed.office.division.en}, ${parsed.office.district || ""}, Sri Lanka`
        );

        return NextResponse.json({
          valid: true,
          office: {
            id:
              parsed.office.id ||
              `ds-${parsed.office.division.en
                .toLowerCase()
                .replace(/[^a-z0-9]+/g, "-")}`,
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
      /divisional secretariat|pradeshiya lekam/i.test(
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
          address:
            serperTopHit.address || `${cap} Divisional Secretariat, Sri Lanka`,
          mapsUrl: buildMapsSearchUrl(`${cap} Divisional Secretariat Sri Lanka`),
        },
      });
    }

    return NextResponse.json({ valid: false, reason: "ONLY_DS_OFFICES" });
  } catch {
    return NextResponse.json({ valid: false, reason: "ONLY_DS_OFFICES" });
  }
}
