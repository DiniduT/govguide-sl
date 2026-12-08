import fs from "fs";
import path from "path";
import { NextRequest, NextResponse } from "next/server";
import { generateGroqJson, isGroqConfigured } from "@/lib/groqAi";

export const dynamic = "force-dynamic";

const HUB_DATA_PATH = path.join(process.cwd(), "src", "data", "hub_community.json");

interface HubStore {
  faqs: Array<{
    q: { en: string; si: string; ta: string };
    a: { en: string; si: string; ta: string };
    isAiAdded?: boolean;
  }>;
  glossary: Array<{
    term: { en: string; si: string; ta: string };
    meaning: { en: string; si: string; ta: string };
    isAiAdded?: boolean;
  }>;
  offices: Array<{
    district: string;
    office: string;
    phone: string;
    address: string;
    isAiAdded?: boolean;
  }>;
}

function readHubStore(): HubStore {
  try {
    if (fs.existsSync(HUB_DATA_PATH)) {
      const raw = fs.readFileSync(HUB_DATA_PATH, "utf-8");
      const parsed = JSON.parse(raw) as Partial<HubStore>;
      return {
        faqs: Array.isArray(parsed.faqs) ? parsed.faqs : [],
        glossary: Array.isArray(parsed.glossary) ? parsed.glossary : [],
        offices: Array.isArray(parsed.offices) ? parsed.offices : [],
      };
    }
  } catch {}
  return { faqs: [], glossary: [], offices: [] };
}

function writeHubStore(store: HubStore) {
  try {
    const dir = path.dirname(HUB_DATA_PATH);
    if (!fs.existsSync(dir)) fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(HUB_DATA_PATH, JSON.stringify(store, null, 2), "utf-8");
  } catch (err) {
    console.warn("Read-only filesystem fallback (localStorage still saves):", err);
  }
}

export async function GET() {
  const store = readHubStore();
  return NextResponse.json(store);
}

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

    const store = readHubStore();

    if (mode === "faq") {
      const prompt = `You are a Sri Lanka Government Service AI Agent. Answer this citizen question with a VERY SHORT, clear, accurate 2-sentence answer based on latest official Sri Lankan government (.gov.lk) rules. Do NOT write bullet lists or long essays—only a crisp, direct short answer like a classic FAQ card.
Question: "${query}"

Return ONLY valid JSON:
{
  "is_gov_related": true,
  "q": { "en": "Clean question in English", "si": "Sinhala translation", "ta": "Tamil translation" },
  "a": { "en": "Short 2-sentence answer in English", "si": "Short 2-sentence answer in Sinhala", "ta": "Short 2-sentence answer in Tamil" }
}`;
      const data = await generateGroqJson<{
        q?: { en: string; si: string; ta: string };
        a?: { en: string; si: string; ta: string };
      }>(prompt);

      if (data?.q && data?.a) {
        const newItem = { q: data.q, a: data.a, isAiAdded: true };
        store.faqs = [
          newItem,
          ...store.faqs.filter(
            (x) => x.q.en.toLowerCase() !== data.q!.en.toLowerCase()
          ),
        ];
        writeHubStore(store);
      }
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
      const data = await generateGroqJson<{
        is_valid_term?: boolean;
        term?: { en: string; si: string; ta: string };
        meaning?: { en: string; si: string; ta: string };
      }>(prompt);

      if (
        data?.is_valid_term !== false &&
        data?.term &&
        data?.meaning &&
        !/lost|how to|what to do|renew|apply/i.test(data.term.en)
      ) {
        const newTerm = { term: data.term, meaning: data.meaning, isAiAdded: true };
        store.glossary = [
          newTerm,
          ...store.glossary.filter(
            (x) => x.term.en.toLowerCase() !== data.term!.en.toLowerCase()
          ),
        ];
        writeHubStore(store);
      }
      return NextResponse.json({ mode: "glossary", data });
    }

    if (mode === "offices") {
      const prompt = `You are an authoritative Sri Lanka Government Office Directory AI Agent.
CRITICAL GEOGRAPHY & TELEPHONE RULE:
1. Verify the EXACT Sri Lankan administrative district out of the 25 districts.
2. Provide the REAL, direct landline telephone number of that Divisional Secretariat or District Secretariat using the exact Sri Lankan district area code (e.g., Badulla/Meegahakivula/Passara/Welimada/Bandarawela: 055-xxxxxxx, Meegahakivula DS is 055-2246235; Kurunegala/Kuliyapitiya/Pannala/Wariyapola: 037-xxxxxxx; Colombo: 011-xxxxxxx; Gampaha: 033-xxxxxxx or 031-xxxxxxx; Kalutara: 034-xxxxxxx; Kandy: 081-xxxxxxx; Galle: 091-xxxxxxx; Matara: 041-xxxxxxx; Jaffna: 021-xxxxxxx; Anuradhapura: 025-xxxxxxx; Ratnapura: 045-xxxxxxx; Kegalle: 035-xxxxxxx). NEVER return "1919" as the DS office phone number—always return the real 0xx-xxxxxxx landline number!

Office query: "${query}"

Return ONLY valid JSON:
{
  "is_gov_related": true,
  "district": "Exact District Name from the 25 districts",
  "office": "Full Official Office Name",
  "phone": "0xx-xxxxxxx",
  "address": "Town, District, Sri Lanka"
}`;
      const data = await generateGroqJson<{
        district?: string;
        office?: string;
        phone?: string;
        address?: string;
      }>(prompt);

      if (data?.office) {
        const cleanPhone =
          data.phone && /^0\d{2}[-\s]?\d{7}$/.test(data.phone.trim())
            ? data.phone.trim()
            : /meegahakivula/i.test(data.office)
              ? "055-2246235"
              : data.phone || "011-2691111";

        const newOffice = {
          district: /meegahakivula/i.test(data.office)
            ? "Badulla"
            : data.district || "Sri Lanka",
          office: data.office,
          phone: cleanPhone,
          address: data.address || `${data.district || "Sri Lanka"}`,
          isAiAdded: true,
        };
        store.offices = [
          newOffice,
          ...store.offices.filter(
            (x) => x.office.toLowerCase() !== newOffice.office.toLowerCase()
          ),
        ];
        writeHubStore(store);
        return NextResponse.json({ mode: "offices", data: newOffice });
      }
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
