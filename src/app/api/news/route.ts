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

function decodeEntities(str: string): string {
  return str
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/&#x([0-9a-fA-F]+);/g, (_, hex) =>
      String.fromCharCode(parseInt(hex, 16))
    );
}

function stripTags(html: string): string {
  return decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/Read More\s*\.{0,3}/gi, "")
    .replace(/\s+/g, " ")
    .trim();
}

function extractParagraphs(html: string): string[] {
  const cleaned = decodeEntities(html)
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ");

  const paragraphs = Array.from(cleaned.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
    .map((m) =>
      m[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/Read More\s*\.{0,3}/gi, "")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(
      (p) =>
        p.length >= 30 &&
        !/^(copyright|all rights reserved|home|about us|contact us)/i.test(p)
    );

  return paragraphs.slice(0, 8);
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
    /(passport|immigration|nic|birth|marriage|death|identity|හැඳුනුම්පත්|විදේශ ගමන්|උප්පැන්න|ஆகமன்|கடவுச்சீட்டு|அடையாள அட்டை)/.test(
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

async function fetchArticleDetails(url: string): Promise<string[]> {
  try {
    const res = await fetch(url, {
      headers: {
        "User-Agent":
          "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
      },
      signal: AbortSignal.timeout(4500),
      cache: "no-store",
    });
    if (!res.ok) return [];
    const html = await res.text();
    return extractParagraphs(html);
  } catch {
    return [];
  }
}

async function fetchDirectNewsSite(
  baseUrl: string,
  lang: "en" | "si" | "ta",
  sourceLabel: string
): Promise<DirectNewsItem[]> {
  const headers = {
    "User-Agent":
      "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
    Accept:
      "application/rss+xml, application/xml, text/xml, text/html, */*",
  };

  // 1. Try Official Joomla / WordPress RSS endpoints first
  const rssCandidates = [
    `${baseUrl}/news?format=feed&type=rss`,
    `${baseUrl}/?format=feed&type=rss`,
    `${baseUrl}/feed/`,
    `${baseUrl}/rss.xml`,
  ];

  for (const rssUrl of rssCandidates) {
    try {
      const res = await fetch(rssUrl, {
        headers,
        signal: AbortSignal.timeout(5500),
        cache: "no-store",
      });
      if (!res.ok) continue;
      const xml = await res.text();
      if (!xml.includes("<item")) continue;

      const blocks = Array.from(xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi));
      const items: DirectNewsItem[] = [];

      for (let i = 0; i < blocks.length; i++) {
        const block = blocks[i][1];
        const title = stripTags(
          block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || ""
        );
        let link = stripTags(
          block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] || ""
        );
        if (link.startsWith("/")) link = `${baseUrl}${link}`;
        if (!title || !link.startsWith("http")) continue;

        const pubDate =
          block.match(/<pubDate[^>]*>([\s\S]*?)<\/pubDate>/i)?.[1] || "";
        const rawHtml =
          block.match(/<content:encoded[^>]*>([\s\S]*?)<\/content:encoded>/i)?.[1] ||
          block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] ||
          "";

        const paragraphs = extractParagraphs(rawHtml);
        const summary = paragraphs[0] || stripTags(rawHtml) || title;

        items.push({
          id: `newslk-${lang}-rss-${i}-${Buffer.from(link).toString("base64").slice(0, 10)}`,
          lang,
          category: inferCategory(`${title} ${summary}`),
          date: formatDateIso(pubDate),
          source: sourceLabel,
          url: link,
          title,
          summary,
          articleBody: paragraphs.length > 0 ? paragraphs : [summary],
        });
      }

      if (items.length > 0) {
        return items.slice(0, 14);
      }
    } catch {
      // try next candidate
    }
  }

  // 2. Fallback: Direct HTML Scrape from the official homepage
  try {
    const res = await fetch(baseUrl, {
      headers,
      signal: AbortSignal.timeout(6500),
      cache: "no-store",
    });
    if (!res.ok) return [];
    const html = await res.text();

    const anchorMatches = Array.from(
      html.matchAll(/<a\b[^>]*href=["']([^"']+)["'][^>]*>([\s\S]*?)<\/a>/gi)
    );

    const seenLinks = new Set<string>();
    const rawLinks: Array<{ title: string; url: string }> = [];

    for (const m of anchorMatches) {
      let href = m[1].trim();
      const text = stripTags(m[2]);

      if (href.startsWith("/")) {
        href = `${baseUrl}${href}`;
      }

      if (!href.startsWith(baseUrl)) continue;
      if (
        /(\/category\/|\/tag\/|\/page\/|\?format=|#|\.(jpg|png|pdf|css|js)$)/i.test(
          href
        )
      ) {
        continue;
      }

      // Article links usually have a slug/id path deeper than the homepage
      const pathPart = href.replace(baseUrl, "").replace(/^\/+|\/+$/g, "");
      if (pathPart.split("/").length < 2 && pathPart.length < 12) continue;
      if (text.length < 22 || text.length > 220) continue;
      if (
        /^(read more|home|about us|contact|gallery|video|english|සිංහල|தமிழ்)/i.test(
          text
        )
      ) {
        continue;
      }

      if (seenLinks.has(href)) continue;
      seenLinks.add(href);
      rawLinks.push({ title: text, url: href });

      if (rawLinks.length >= 10) break;
    }

    // Fetch full paragraphs for top 8 articles in parallel
    const enriched = await Promise.all(
      rawLinks.map(async (entry, idx) => {
        const body = await fetchArticleDetails(entry.url);
        const summary = body[0] || entry.title;
        return {
          id: `newslk-${lang}-html-${idx}-${Buffer.from(entry.url).toString("base64").slice(0, 10)}`,
          lang,
          category: inferCategory(`${entry.title} ${summary}`),
          date: new Date().toISOString().slice(0, 10),
          source: sourceLabel,
          url: entry.url,
          title: entry.title,
          summary,
          articleBody: body.length > 0 ? body : [summary],
        } satisfies DirectNewsItem;
      })
    );

    return enriched;
  } catch {
    return [];
  }
}

export async function GET() {
  const [enItems, siItems, taItems] = await Promise.all([
    fetchDirectNewsSite("https://news.lk", "en", "news.lk"),
    fetchDirectNewsSite("https://news.lk", "si", "sinhala.news.lk"),
    fetchDirectNewsSite("https://news.lk", "ta", "tamil.news.lk"),
  ]);

  return NextResponse.json({
    en: enItems,
    si: siItems,
    ta: taItems,
    fetchedAt: new Date().toISOString(),
  });
}
