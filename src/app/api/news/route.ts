import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type NewsCategory =
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

export interface LocalizedNewsContent {
  title: string;
  summary: string;
  articleBody: string[];
}

export interface UnifiedNewsItem {
  id: string;
  category: NewsCategory;
  date: string;
  source: string;
  url: string;
  en: LocalizedNewsContent;
  si: LocalizedNewsContent;
  ta: LocalizedNewsContent;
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

function isValidArticleUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const path = parsed.pathname.toLowerCase();
    const full = rawUrl.toLowerCase();

    // Reject root homepages or pagination/tag pages
    if (path === "/" || path === "" || path === "/index.php") return false;
    if (/(\/tag\/|\/category\/|\/author\/|\/page\/|\?format=)/.test(full)) {
      return false;
    }

    return OFFICIAL_DOMAINS.some(
      (d) => host === d.replace(/^\./, "") || host.endsWith(d)
    );
  } catch {
    return false;
  }
}

function isJunkTitle(title: string): boolean {
  const lower = title.toLowerCase().trim();
  if (lower.length < 18) return true;
  if (
    /(official government news portal|රජයේ නිල පුවත් වෙබ් අඩවිය|மாவட்ட செய்திகள்|home\s*-|news\s*\|\s*news\.lk|page\s*\d+)/i.test(
      lower
    )
  ) {
    return true;
  }
  return false;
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
    /(exam|result|doenets|scholarship|a\/l|o\/l|ugc|university|education|school)/.test(
      lower
    )
  ) {
    return "exams";
  }
  if (
    /(gazette|vacanc|recruit|interview|psc|appointment|public service)/.test(
      lower
    )
  ) {
    return "jobs_gazette";
  }
  if (
    /(passport|immigration|nic|birth|marriage|death|identity)/.test(lower)
  ) {
    return "identity";
  }
  if (
    /(driving|licence|license|dmt|motor|vehicle|railway|transport|bus|expressway)/.test(
      lower
    )
  ) {
    return "transport";
  }
  if (
    /(aswesuma|welfare|epf|etf|pension|tax|samurdhi|allowance|bank|economy|finance|budget)/.test(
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

export async function GET() {
  const serperKey = process.env.SERPER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  if (!serperKey) {
    return NextResponse.json({ items: [], fetchedAt: new Date().toISOString() });
  }

  const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
  const queries = [
    "site:news.lk/news Sri Lanka 2026",
    "site:gov.lk (circular OR gazette OR exam OR results OR passport OR notice) 2026",
    "site:doenets.lk OR site:ugc.ac.lk OR site:psc.gov.lk notice 2026",
  ];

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
          hl: "en",
          num: 10,
        }),
        cache: "no-store",
      })
        .then((r) => (r.ok ? r.json() : { organic: [] }))
        .catch(() => ({ organic: [] }))
    )
  );

  const seenUrls = new Set<string>();
  const baseItems: Array<{
    id: string;
    category: NewsCategory;
    date: string;
    source: string;
    url: string;
    title: string;
    summary: string;
  }> = [];

  for (const data of responses) {
    const organic = Array.isArray(data?.organic) ? data.organic : [];
    for (const o of organic) {
      const link = String(o.link || "").trim();
      const title = cleanText(String(o.title || ""));
      const snippet = cleanText(String(o.snippet || title));

      if (!link || !title || isJunkTitle(title)) continue;
      if (!isValidArticleUrl(link)) continue;
      if (seenUrls.has(link)) continue;
      seenUrls.add(link);

      let host = "news.lk";
      try {
        host = new URL(link).hostname.replace(/^www\./, "");
      } catch {
        // ignore
      }

      baseItems.push({
        id: `gov-${baseItems.length}-${Buffer.from(link).toString("base64").slice(0, 10)}`,
        category: inferCategory(`${title} ${snippet}`),
        date: formatDateIso(String(o.date || "")),
        source: host,
        url: link,
        title,
        summary: snippet,
      });
    }
  }

  const topItems = baseItems
    .sort((a, b) => (Date.parse(b.date) || 0) - (Date.parse(a.date) || 0))
    .slice(0, 9);

  // Translate the exact same items into Sinhala and Tamil once (cached for 12h on client)
  if (topItems.length > 0 && groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const completion = await groq.chat.completions.create({
        model: "llama-3.1-8b-instant",
        temperature: 0.1,
        max_completion_tokens: 4096,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are a professional Sri Lankan trilingual government translator (English, Sinhala, Tamil).
For each input item, produce clean English, natural Sinhala (සිංහල), and natural Tamil (தமிழ்) versions of the exact same news item.
Return a JSON object: { "translations": [ { "id": "...", "en": { "title": "...", "summary": "..." }, "si": { "title": "...", "summary": "..." }, "ta": { "title": "...", "summary": "..." } } ] }`,
          },
          {
            role: "user",
            content: JSON.stringify(
              topItems.map((i) => ({
                id: i.id,
                title: i.title,
                summary: i.summary,
              }))
            ),
          },
        ],
      });

      const raw = completion.choices[0]?.message?.content || "{}";
      const parsed = JSON.parse(raw) as {
        translations?: Array<{
          id: string;
          en?: { title?: string; summary?: string };
          si?: { title?: string; summary?: string };
          ta?: { title?: string; summary?: string };
        }>;
      };

      const map = new Map(
        (parsed.translations || []).map((t) => [t.id, t])
      );

      const unified: UnifiedNewsItem[] = topItems.map((item) => {
        const tr = map.get(item.id);
        const enTitle = tr?.en?.title?.trim() || item.title;
        const enSummary = tr?.en?.summary?.trim() || item.summary;
        const siTitle = tr?.si?.title?.trim() || enTitle;
        const siSummary = tr?.si?.summary?.trim() || enSummary;
        const taTitle = tr?.ta?.title?.trim() || enTitle;
        const taSummary = tr?.ta?.summary?.trim() || enSummary;

        return {
          id: item.id,
          category: item.category,
          date: item.date,
          source: item.source,
          url: item.url,
          en: { title: enTitle, summary: enSummary, articleBody: [enSummary] },
          si: { title: siTitle, summary: siSummary, articleBody: [siSummary] },
          ta: { title: taTitle, summary: taSummary, articleBody: [taSummary] },
        };
      });

      return NextResponse.json({
        items: unified,
        fetchedAt: new Date().toISOString(),
      });
    } catch {
      // Fallback if Groq rate limit hits: return same English items across languages
    }
  }

  const fallbackUnified: UnifiedNewsItem[] = topItems.map((item) => ({
    id: item.id,
    category: item.category,
    date: item.date,
    source: item.source,
    url: item.url,
    en: { title: item.title, summary: item.summary, articleBody: [item.summary] },
    si: { title: item.title, summary: item.summary, articleBody: [item.summary] },
    ta: { title: item.title, summary: item.summary, articleBody: [item.summary] },
  }));

  return NextResponse.json({
    items: fallbackUnified,
    fetchedAt: new Date().toISOString(),
  });
}
