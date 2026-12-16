import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const revalidate = 43200; // Auto-refresh twice a day (every 12 hours)

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

const MODELS = [
  "llama-3.3-70b-versatile",
  "openai/gpt-oss-120b",
  "qwen/qwen3-32b",
];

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

function isNoise(text: string): boolean {
  const lower = text.toLowerCase();
  return /(cricket|odi|t20|test match|premier league|football|rugby|olympic|yamaha|motor show|launches|brand|directory|contact us|home -)/.test(
    lower
  );
}

async function fetchTop6StateNews(): Promise<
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
          q: "Sri Lanka government cabinet OR ministry OR passport OR examination OR public service",
          gl: "lk",
          tbs: "qdr:w",
          num: 10,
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
          const source = cleanText(item.source || "Sri Lanka State News");

          if (!title || title.length < 15 || !url.startsWith("http")) continue;
          if (seen.has(title.toLowerCase()) || isNoise(`${title} ${snippet}`)) {
            continue;
          }
          seen.add(title.toLowerCase());

          const summary =
            snippet.length > 20
              ? snippet.length > 150
                ? `${snippet.slice(0, 147)}...`
                : snippet
              : `Official news update from ${source}.`;

          results.push({
            id: `state-news-${results.length}`,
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

          if (!title || title.length < 15 || !url.startsWith("http")) continue;
          if (seen.has(title.toLowerCase()) || isNoise(`${title} ${desc}`)) {
            continue;
          }
          seen.add(title.toLowerCase());

          const summary =
            desc.length > 25 && desc.toLowerCase() !== title.toLowerCase()
              ? desc.length > 150
                ? `${desc.slice(0, 147)}...`
                : desc
              : "Official news update reported by dailynews.lk.";

          results.push({
            id: `state-news-${results.length}`,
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

  const systemPrompt = `You are a professional Sri Lankan government news translator.
Translate the given JSON array of English news items into natural, accurate Sinhala ("si") and Tamil ("ta").
RULES:
1. Return ONLY a valid JSON array matching the exact length and order of the input array.
2. Each object in the array MUST have exact keys: "si_title", "si_summary", "ta_title", "ta_summary".
3. Do NOT include any markdown fences, explanations, or extra text outside the JSON array.`;

  const userPrompt = JSON.stringify(
    items.map((i) => ({ title: i.title, summary: i.summary }))
  );

  for (const model of MODELS) {
    try {
      const completion = await groq.chat.completions.create({
        model,
        messages: [
          { role: "system", content: systemPrompt },
          { role: "user", content: userPrompt },
        ],
        temperature: 0.1,
        max_completion_tokens: 4096,
      });

      const raw = (completion.choices?.[0]?.message?.content || "")
        .replace(/<think>[\s\S]*?<\/think>/gi, "")
        .replace(/^```json\s*/i, "")
        .replace(/```$/i, "")
        .trim();

      const arrayMatch = raw.match(/\[[\s\S]*\]/);
      if (!arrayMatch) continue;

      const list = JSON.parse(arrayMatch[0]) as Array<{
        si_title?: string;
        si_summary?: string;
        ta_title?: string;
        ta_summary?: string;
      }>;

      if (Array.isArray(list) && list.length > 0 && list[0]?.si_title) {
        return items.map((item, idx) => {
          const tr = list[idx] || {};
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
      }
    } catch (err) {
      console.error(`Groq news translation failed on ${model}:`, err);
    }
  }

  return items.map((item) => ({
    id: item.id,
    source: item.source,
    url: item.url,
    title: { en: item.title, si: item.title, ta: item.title },
    summary: { en: item.summary, si: item.summary, ta: item.summary },
  }));
}

export async function GET() {
  const englishNews = await fetchTop6StateNews();
  const articles = await translateNewsWithGroq(englishNews);

  return NextResponse.json({
    articles,
    fetchedAt: new Date().toISOString(),
  });
}
