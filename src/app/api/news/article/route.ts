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

  if (pMatches.length > 0) {
    return pMatches.slice(0, 14);
  }

  const fallbackText = withoutChrome
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();

  return fallbackText ? [fallbackText.slice(0, 2800)] : [];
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
    const fallbackBody = Array.isArray(body.articleBody)
      ? body.articleBody
      : body.summary
        ? [body.summary]
        : [];
    const fallbackKeys = Array.isArray(body.keyPoints) ? body.keyPoints : [];

    let scrapedParagraphs: string[] = [];
    if (url.startsWith("http")) {
      try {
        const res = await fetch(url, {
          headers: {
            "User-Agent":
              "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 Chrome/124.0 Safari/537.36",
          },
          signal: AbortSignal.timeout(5500),
          cache: "no-store",
        });
        if (res.ok && (res.headers.get("content-type") || "").includes("text/html")) {
          const html = await res.text();
          scrapedParagraphs = extractCleanParagraphs(html);
        }
      } catch {
        // use fallbackBody
      }
    }

    const sourceParagraphs =
      scrapedParagraphs.length >= 2 ? scrapedParagraphs : fallbackBody;

    const groqKey = process.env.GROQ_API_KEY;
    if (!groqKey) {
      return NextResponse.json({
        title,
        articleBody: sourceParagraphs,
        keyPoints: fallbackKeys,
      });
    }

    const langInstruction =
      targetLang === "si"
        ? "Write the ENTIRE response in natural, clear, formal Sinhala (සිංහල). Translate the headline, every paragraph, and every bullet point accurately into Sinhala."
        : targetLang === "ta"
          ? "Write the ENTIRE response in natural, clear, formal Tamil (தமிழ்). Translate the headline, every paragraph, and every bullet point accurately into Tamil."
          : "Write the ENTIRE response in clear, complete journalistic English. Fix any cut-off words in the headline so it is a complete sentence.";

    const groq = new Groq({ apiKey: groqKey });
    const completion = await groq.chat.completions.create({
      model: "llama-3.3-70b-versatile",
      temperature: 0.2,
      max_completion_tokens: 2048,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: `You are a Sri Lankan Official Government News Editor & Translator.
${langInstruction}
Rules:
1. Never leave any sentence or headline cut off with "...".
2. Present the complete, well-structured official notice using the provided article text so citizens do not miss any circular number, date, eligibility rule, or instruction.
3. Return strict JSON with keys:
- "title": complete, full translated headline
- "articleBody": array of 3 to 6 complete, detailed paragraphs covering the full official notice
- "keyPoints": array of 3 to 4 actionable bullet points for citizens`,
        },
        {
          role: "user",
          content: JSON.stringify({
            originalTitle: title,
            source: body.source || "gov.lk",
            date: body.date || "",
            rawParagraphs: sourceParagraphs,
            existingKeyPoints: fallbackKeys,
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
          : sourceParagraphs,
      keyPoints:
        Array.isArray(parsed.keyPoints) && parsed.keyPoints.length > 0
          ? parsed.keyPoints
          : fallbackKeys,
    });
  } catch {
    return NextResponse.json(
      { error: "Failed to load full article" },
      { status: 500 }
    );
  }
}
