import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const revalidate = 3600; // Cache 1 hour: zero rate limits & instant language switching

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export interface TrilingualNewsItem {
  id: string;
  source: string;
  url: string;
  publishedAt?: string;
  title: { en: string; si: string; ta: string };
  summary: { en: string; si: string; ta: string };
}

function cleanText(raw: string): string {
  return raw
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&#8211;|&ndash;/g, "-")
    .replace(/&#8212;|&mdash;/g, "-")
    .replace(/&#8216;|&#8217;/g, "'")
    .replace(/&#8220;|&#8221;/g, '"')
    .replace(/&#(\d+);/g, (_, dec) => String.fromCharCode(Number(dec)))
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/https?:\/\/\S+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function isCommercialOrSportsNoise(text: string): boolean {
  const lower = text.toLowerCase();
  return /(cricket|odi|t20|test match|premier league|football|rugby|olympic|yamaha|motor show|launches|brand)/.test(
    lower
  );
}

async function fetchSriLankaStateNews(): Promise<
  Array<{ id: string; title: string; summary: string; source: string; url: string }>
> {
  const results: Array<{
    id: string;
    title: string;
    summary: string;
    source: string;
    url: string;
  }> = [];
  const seen = new Set<string>();

  // 1. Primary: Serper.dev News Search for Sri Lanka Government & Public Service Updates
  if (process.env.SERPER_API_KEY) {
    try {
      const serperUrl = "https://" + "google." + "serper.dev" + "/news";
      const res = await fetch(serperUrl, {
        method: "POST",
        headers: {
          "X-API-KEY": process.env.SERPER_API_KEY,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: "Sri Lanka government ministry OR cabinet OR exam OR passport OR public service",
          gl: "lk",
          tbs: "qdr:w", // Past week
          num: 8,
        }),
        signal: AbortSignal.timeout(6000),
      });

      if (res.ok) {
        const data = (await res.json()) as {
          news?: Array<{
            title?: string;
            snippet?: string;
            source?: string;
            link?: string;
          }>;
        };
        for (const item of data.news || []) {
          if (results.length >= 6) break;
          const title = cleanText(item.title || "");
          const snippet = cleanText(item.snippet || "");
          const url = (item.link || "").trim();
          const source = cleanText(item.source || "Sri Lanka News");

          if (!title || title.length < 12 || !url.startsWith("http")) continue;
          if (seen.has(title.toLowerCase()) || isCommercialOrSportsNoise(`${title} ${snippet}`)) {
            continue;
          }
          seen.add(title.toLowerCase());

          const summary =
            snippet.length > 20
              ? snippet.length > 155
                ? `${snippet.slice(0, 152)}...`
                : snippet
              : `Latest report from ${source}. Tap below to read on the official website.`;

          results.push({
            id: `serper-${results.length}-${Buffer.from(title).toString("base64").slice(0, 8)}`,
            title,
            summary,
            source,
            url,
          });
        }
      }
    } catch {
      // Fallback to RSS below
    }
  }

  // 2. Fallback: Direct RSS from dailynews.lk if Serper returned fewer than 6 items
  if (results.length < 6) {
    try {
      const rssUrl = "https://dailynews." + "lk/category/local/feed/";
      const res = await fetch(rssUrl, {
        headers: {
          "User-Agent": "Mozilla/5.0 (compatible; GovGuideBot/1.0)",
          Accept: "application/rss+xml, application/xml, text/xml, */*",
        },
        signal: AbortSignal.timeout(6000),
      });
      if (res.ok) {
        const xml = await res.text();
        const blocks = Array.from(xml.matchAll(/<item\b[^>]*>([\s\S]*?)<\/item>/gi));
        for (const match of blocks) {
          if (results.length >= 6) break;
          const block = match[1];
          const title = cleanText(block.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || "");
          const url = cleanText(block.match(/<link[^>]*>([\s\S]*?)<\/link>/i)?.[1] || "");
          const desc = cleanText(block.match(/<description[^>]*>([\s\S]*?)<\/description>/i)?.[1] || "");

          if (!title || title.length < 12 || !url.startsWith("http")) continue;
          if (seen.has(title.toLowerCase()) || isCommercialOrSportsNoise(`${title} ${desc}`)) {
            continue;
          }
          seen.add(title.toLowerCase());

          const summary =
            desc.length > 25 && desc.toLowerCase() !== title.toLowerCase()
              ? desc.length > 155
                ? `${desc.slice(0, 152)}...`
                : desc
              : "Official news update reported by dailynews.lk.";

          results.push({
            id: `rss-${results.length}-${Buffer.from(title).toString("base64").slice(0, 8)}`,
            title,
            summary,
            source: "dailynews.lk",
            url,
          });
        }
      }
    } catch {
      // Continue
    }
  }

  return results;
}

async function translateNewsWithGroq(
  items: Array<{ id: string; title: string; summary: string; source: string; url: string }>
): Promise<TrilingualNewsItem[]> {
  if (!process.env.GROQ_API_KEY || items.length === 0) {
    return items.map((item) => ({
      id: item.id,
      source: item.source,
      url: item.url,
      title: { en: item.title, si: item.title, ta: item.title },
      summary: { en: item.summary, si: item.summary, ta: item.summary },
    }));
  }

  try {
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      messages: [
        {
          role: "system",
          content:
            'You are a professional Sri Lankan news translator. Translate the given JSON array of English news items into natural, accurate Sinhala ("si") and Tamil ("ta"). Return ONLY a valid JSON array of the exact same length and order, where each object has keys: "si_title", "si_summary", "ta_title", "ta_summary". No markdown fences or extra text.',
        },
        {
          role: "user",
          content: JSON.stringify(
            items.map((i) => ({ title: i.title, summary: i.summary }))
          ),
        },
      ],
      temperature: 0.1,
      max_completion_tokens: 2048,
    });

    const raw = (completion.choices?.[0]?.message?.content || "")
      .replace(/<think>[\s\S]*?<\/think>/gi, "")
      .replace(/^```json\s*/i, "")
      .replace(/```$/i, "")
      .trim();

    const translated = JSON.parse(raw) as Array<{
      si_title?: string;
      si_summary?: string;
      ta_title?: string;
      ta_summary?: string;
    }>;

    return items.map((item, idx) => {
      const tr = translated[idx] || {};
      return {
        id: item.id,
        source: item.source,
        url: item.url,
        title: {
          en: item.title,
          si: tr.si_title?.trim() || item.title,
          ta: tr.ta_title?.trim() || item.title,
        },
        summary: {
          en: item.summary,
          si: tr.si_summary?.trim() || item.summary,
          ta: tr.ta_summary?.trim() || item.summary,
        },
      };
    });
  } catch (err) {
    console.error("Groq news translation error:", err);
    return items.map((item) => ({
      id: item.id,
      source: item.source,
      url: item.url,
      title: { en: item.title, si: item.title, ta: item.title },
      summary: { en: item.summary, si: item.summary, ta: item.summary },
    }));
  }
}

export async function GET() {
  const englishNews = await fetchSriLankaStateNews();
  const articles = await translateNewsWithGroq(englishNews);

  return NextResponse.json({
    articles,
    fetchedAt: new Date().toISOString(),
  });
}
