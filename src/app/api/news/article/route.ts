import { NextRequest, NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function extractCleanParagraphs(html: string): string[] {
  const withoutChrome = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
    .replace(/<header[\s\S]*?<\/header>/gi, " ")
    .replace(/<footer[\s\S]*?<\/footer>/gi, " ")
    .replace(/<aside[\s\S]*?<\/aside>/gi, " ");

  const pMatches = Array.from(
    withoutChrome.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi)
  )
    .map((m) =>
      m[1]
        .replace(/<[^>]+>/g, " ")
        .replace(/&nbsp;/gi, " ")
        .replace(/&amp;/gi, "&")
        .replace(/&quot;/gi, '"')
        .replace(/&#39;/gi, "'")
        .replace(/\s+/g, " ")
        .trim()
    )
    .filter(
      (p) =>
        p.length >= 45 &&
        !/^(home|about us|contact us|skip to|copyright|all rights reserved|follow us|search)/i.test(
          p
        )
    );

  return pMatches.slice(0, 12);
}

export async function POST(req: NextRequest) {
  try {
    const body = (await req.json()) as {
      url?: string;
      title?: string;
      summary?: string;
      articleBody?: string[];
      keyPoints?: string[];
      source?: string;
      date?: string;
      language?: "en" | "si" | "ta";
    };

    const targetLang = body.language || "en";
    const url = (body.url || "").trim();
    const title = (body.title || "").trim();
    const summary = (body.summary || "").trim();
    const source = (body.source || "gov.lk").trim();
    const date = (body.date || "").trim();

    let scrapedParagraphs: string[] = [];

    // 1. Try direct HTML fetch
    if (url.startsWith("http")) {
      try {
        const res = await fetch(url, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
          },
          signal: AbortSignal.timeout(4000),
          cache: "no-store",
        });
        if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
          const html = await res.text();
          scrapedParagraphs = extractCleanParagraphs(html);
        }
      } catch {
        // ignore
      }
    }

    // 2. Also gather deeper context via Serper so blocked .gov.lk pages still give full details
    const serperKey = process.env.SERPER_API_KEY;
    let searchSnippets: string[] = [];
    if (serperKey && title) {
      try {
        const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
        const sRes = await fetch(serperEndpoint, {
          method: "POST",
          headers: {
            "X-API-KEY": serperKey,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            q: `${title} ${source} Sri Lanka`,
            gl: "lk",
            num: 5,
          }),
          cache: "no-store",
        });
        if (sRes.ok) {
          const sData = (await sRes.json()) as {
            organic?: Array<{ title?: string; snippet?: string }>;
          };
          searchSnippets = (sData.organic || [])
            .map((o) => `${o.title || ""}: ${o.snippet || ""}`.trim())
            .filter(Boolean);
        }
      } catch {
        // ignore
      }
    }

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json({
        title,
        articleBody: scrapedParagraphs.length > 0 ? scrapedParagraphs : [summary],
        keyPoints: body.keyPoints || [],
      });
    }

    const langInstruction =
      targetLang === "si"
        ? "Write the ENTIRE JSON output in natural, clear, formal Sinhala (සිංහල). Translate every single word, title, paragraph, and bullet point into Sinhala."
        : targetLang === "ta"
          ? "Write the ENTIRE JSON output in natural, clear, formal Tamil (தமிழ்). Translate every single word, title, paragraph, and bullet point into Tamil."
          : "Write the ENTIRE JSON output in clear, complete, formal journalistic English.";

    const groq = new Groq({ apiKey: groqKey });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      max_completion_tokens: 2048,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a Sri Lankan Official Government Information Specialist & Translator.
${langInstruction}
Using the provided official source details and search context, write a complete, helpful, well-structured official notice for Sri Lankan citizens.
Never truncate sentences with "...". Explain clearly what the announcement is about, who it applies to, relevant circular/portal details, and what steps citizens should follow.

Return strict JSON with keys:
- "title": complete, full headline in the requested language
- "articleBody": array of 3 to 4 comprehensive, well-written paragraphs in the requested language
- "keyPoints": array of 3 to 4 clear citizen action steps or important takeaways in the requested language`,
        },
        {
          role: "user",
          content: JSON.stringify({
            headline: title,
            summary,
            sourcePortal: source,
            publishedDate: date,
            officialUrl: url,
            extractedPageParagraphs: scrapedParagraphs,
            relatedOfficialSnippets: searchSnippets,
          }),
        },
      ],
    });

    const parsed = JSON.parse(
      completion.choices[0]?.message?.content || "{}"
    ) as {
      title?: string;
      articleBody?: string[];
      keyPoints?: string[];
    };

    return NextResponse.json({
      title: parsed.title?.trim() || title,
      articleBody:
        Array.isArray(parsed.articleBody) && parsed.articleBody.length > 0
          ? parsed.articleBody
          : scrapedParagraphs.length > 0
            ? scrapedParagraphs
            : [summary],
      keyPoints:
        Array.isArray(parsed.keyPoints) && parsed.keyPoints.length > 0
          ? parsed.keyPoints
          : body.keyPoints || [],
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load full article" },
      { status: 500 }
    );
  }
}
