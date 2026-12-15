import { NextResponse } from "next/server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type NewsCategory =
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

export interface DirectNewsItem {
  id: string;
  lang: "en" | "si" | "ta";
  category: NewsCategory;
  date: string;
  source: string;
  url: string;
  title: string;
  summary: string;
  articleBody: string[];
}

const OFFICIAL_DOMAINS = [
  "news.lk",
  ".gov.lk",
  "doenets.lk",
  "ugc.ac.lk",
  "epf.lk",
  "ntmi.lk",
  "sltb.lk",
];

function isOfficialSite(rawUrl: string): boolean {
  try {
    const host = new URL(rawUrl).hostname.toLowerCase();
    const full = rawUrl.toLowerCase();
    if (/(\/tag\/|\/category\/|\/author\/|\?format=)/.test(full)) return false;
    return OFFICIAL_DOMAINS.some(
      (d) => host === d.replace(/^\./, "") || host.endsWith(d)
    );
  } catch {
    return false;
  }
}

function cleanText(raw: string): string {
  return raw
    .replace(/\s*\|\s*(news\.lk|government of sri lanka|official portal).*$/i, "")
    .replace(/\s*-\s*news\.lk$/i, "")
    .replace(/Read More\s*\.{0,3}/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function inferCategory(text: string): NewsCategory {
  const lower = text.toLowerCase();
  if (
    /(exam|result|doenets|scholarship|a\/l|o\/l|ugc|university|education|school|විභාග|ප්‍රතිඵල|ශිෂ්‍යත්ව|විශ්වවිද්‍යාල|අධ්‍යාපන|பரீட்சை|கல்வி|பல்கலைக்கழக)/.test(
      lower
    )
  ) {
    return "exams";
  }
  if (
    /(gazette|vacanc|recruit|interview|psc|appointment|public service|ගැසට්|පුරප්පාඩු|රැකියා|පත්වීම්|வர்த்தமானி|வேலைவாய்ப்பு)/.test(
      lower
    )
  ) {
    return "jobs_gazette";
  }
  if (
    /(passport|immigration|nic|birth|marriage|death|identity|හැඳුනුම්පත්|විදේශ ගමන්|උප්පැන්න|கடவுச்சீட்டு|அடையாள அட்டை)/.test(
      lower
    )
  ) {
    return "identity";
  }
  if (
    /(driving|licence|license|dmt|motor|vehicle|railway|transport|bus|expressway|රියදුරු|ප්‍රවාහන|දුම්රිය|බස්|போக்குவரத்து|சாரதி)/.test(
      lower
    )
  ) {
    return "transport";
  }
  if (
    /(aswesuma|welfare|epf|etf|pension|tax|samurdhi|allowance|bank|economy|finance|budget|අස්වැසුම|සුබසාධන|විශ්‍රාම|බදු|ආර්ථික|මුදල්|நலன்புரி|ஓய்வூதியம்|பொருளாதாரம்)/.test(
      lower
    )
  ) {
    return "welfare_finance";
  }
  return "notices";
}

function formatDateIso(rawDate: string): string {
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

async function searchOfficialByLanguage(
  serperKey: string,
  lang: "en" | "si" | "ta",
  queries: string[]
): Promise<DirectNewsItem[]> {
  const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";

  const responses = await Promise.all(
    queries.map((q) =>
      fetch(serperEndpoint, {
        method: "POST",
        headers: {
          "X-API-KEY": serperKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q,
          gl: "lk",
          hl: lang,
          num: 10,
        }),
        cache: "no-store",
      })
        .then((r) => (r.ok ? r.json() : { organic: [] }))
        .catch(() => ({ organic: [] }))
    )
  );

  const seenUrls = new Set<string>();
  const items: DirectNewsItem[] = [];

  for (const data of responses) {
    const organic = Array.isArray(data?.organic) ? data.organic : [];
    for (const o of organic) {
      const link = String(o.link || "").trim();
      const title = cleanText(String(o.title || ""));
      const snippet = cleanText(String(o.snippet || title));

      if (!link || !title || title.length < 15) continue;
      if (!isOfficialSite(link)) continue;
      if (seenUrls.has(link)) continue;
      seenUrls.add(link);

      let host = "news.lk";
      try {
        host = new URL(link).hostname.replace(/^www\./, "");
      } catch {
        // ignore
      }

      items.push({
        id: `gov-${lang}-${items.length}-${Buffer.from(link).toString("base64").slice(0, 10)}`,
        lang,
        category: inferCategory(`${title} ${snippet}`),
        date: formatDateIso(String(o.date || "")),
        source: host,
        url: link,
        title,
        summary: snippet,
        articleBody: [snippet],
      });
    }
  }

  return items
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
    .slice(0, 14);
}

export async function GET() {
  const serperKey = process.env.SERPER_API_KEY;
  if (!serperKey) {
    return NextResponse.json({
      en: [],
      si: [],
      ta: [],
      fetchedAt: new Date().toISOString(),
    });
  }

  const [enItems, siItems, taItems] = await Promise.all([
    searchOfficialByLanguage(serperKey, "en", [
      "site:news.lk/news Sri Lanka 2026",
      "site:gov.lk (circular OR gazette OR exam OR results OR passport OR notice) 2026",
      "site:doenets.lk OR site:ugc.ac.lk OR site:psc.gov.lk notice 2026",
    ]),
    searchOfficialByLanguage(serperKey, "si", [
      "site:sinhala.news.lk ශ්‍රී ලංකා රජයේ පුවත් 2026",
      "site:gov.lk (නිවේදන OR විභාග OR ගැසට් OR ප්‍රතිඵල OR පාස්පෝට්) 2026",
      "site:doenets.lk OR site:pubad.gov.lk OR site:documents.gov.lk නිවේදන 2026",
    ]),
    searchOfficialByLanguage(serperKey, "ta", [
      "site:tamil.news.lk இலங்கை அரசாங்க செய்திகள் 2026",
      "site:gov.lk (அறிவிப்பு OR பரீட்சை OR வர்த்தமானி OR கடவுச்சீட்டு) 2026",
      "site:doenets.lk OR site:pubad.gov.lk OR site:documents.gov.lk 2026",
    ]),
  ]);

  return NextResponse.json({
    en: enItems,
    si: siItems,
    ta: taItems,
    fetchedAt: new Date().toISOString(),
  });
}
