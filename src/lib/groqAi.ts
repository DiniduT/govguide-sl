import Groq from "groq-sdk";

const apiKey = process.env.GROQ_API_KEY;

export function isGroqConfigured(): boolean {
  return Boolean(apiKey && apiKey.trim().length > 0);
}

export function getGroqClient(): Groq | null {
  if (!isGroqConfigured()) return null;
  return new Groq({ apiKey });
}

export async function generateGroqText(
  prompt: string,
  systemPrompt = "You are GovGuide SL, an expert assistant for Sri Lankan government services."
): Promise<string> {
  const groq = getGroqClient();
  if (groq) {
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3-32b", "openai/gpt-oss-20b"]) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
          max_tokens: 4096,
        });
        const text = completion.choices[0]?.message?.content?.trim();
        if (text) return text;
      } catch (err) {
        console.warn(`Groq text (${model}) failed:`, err);
      }
    }
  }

  // Local Ollama fallback
  const ollamaRes = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || "gemma3:4b",
      prompt: `${systemPrompt}\n\n${prompt}`,
      stream: false,
    }),
    signal: AbortSignal.timeout(15000),
  });
  if (!ollamaRes.ok) {
    throw new Error("Both Groq and local Ollama failed.");
  }
  const data = (await ollamaRes.json()) as { response?: string };
  return (data.response || "").trim();
}

export async function generateGroqJson<T = unknown>(
  prompt: string,
  systemPrompt = "You are GovGuide SL. Return ONLY valid JSON."
): Promise<T> {
  const groq = getGroqClient();
  if (groq) {
    for (const model of ["openai/gpt-oss-120b", "qwen/qwen3-32b", "openai/gpt-oss-20b"]) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            { role: "system", content: systemPrompt },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
          max_tokens: 4096,
        });
        const raw = (completion.choices[0]?.message?.content?.trim() || "{}").replace(
          /<think>[\s\S]*?<\/think>/gi,
          ""
        );
        const start = raw.indexOf("{");
        const end = raw.lastIndexOf("}");
        const jsonStr = start !== -1 && end > start ? raw.slice(start, end + 1) : raw;
        return JSON.parse(jsonStr) as T;
      } catch (err) {
        console.warn(`Groq JSON (${model}) failed:`, err);
      }
    }
  }

  // Local Ollama JSON fallback
  const ollamaRes = await fetch("http://127.0.0.1:11434/api/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      model: process.env.OLLAMA_MODEL || "gemma3:4b",
      prompt: `${systemPrompt}\n\n${prompt}`,
      format: "json",
      stream: false,
    }),
    signal: AbortSignal.timeout(20000),
  });
  if (!ollamaRes.ok) {
    throw new Error("Both Groq and local Ollama JSON failed.");
  }
  const data = (await ollamaRes.json()) as { response?: string };
  const cleaned = (data.response || "{}")
    .replace(/^```json\s*/i, "")
    .replace(/```\s*$/i, "")
    .trim();
  return JSON.parse(cleaned) as T;
}

export async function searchGoogleSriLanka(query: string): Promise<{
  results: Array<{ title: string; url: string; snippet: string }>;
  pageTexts: Array<{ url: string; text: string }>;
}> {
  const serperKey = process.env.SERPER_API_KEY?.trim();
  const results: Array<{ title: string; url: string; snippet: string }> = [];
  const seenUrls = new Set<string>();

  if (serperKey) {
    const queries = [
      { q: `${query} Sri Lanka procedure required documents form fees site:gov.lk`, num: 6 },
      { q: `${query} Sri Lanka official procedure documents fees`, num: 4 },
    ];

    const responses = await Promise.all(
      queries.map(async (item) => {
        try {
          const res = await fetch("https://google.serper.dev/search", {
            method: "POST",
            headers: {
              "X-API-KEY": serperKey,
              "Content-Type": "application/json",
            },
            body: JSON.stringify({ q: item.q, gl: "lk", num: item.num }),
            signal: AbortSignal.timeout(8000),
          });
          return res.ok ? await res.json() : null;
        } catch {
          return null;
        }
      })
    );

    for (const data of responses) {
      if (!data) continue;
      if (data.answerBox?.snippet && data.answerBox?.link && !seenUrls.has(data.answerBox.link)) {
        seenUrls.add(data.answerBox.link);
        results.push({
          title: data.answerBox.title || "Google Answer",
          url: data.answerBox.link,
          snippet: data.answerBox.snippet,
        });
      }
      const isDsQuery = /(divisional secretariat|grama niladhari|ds office)/i.test(query);
      for (const org of data.organic || []) {
        const url = org.link || "";
        const isLocalDs = /\.(ds|dist)\.gov\.lk/i.test(url);
        if (!isDsQuery && isLocalDs) continue;
        if (url.startsWith("http") && (url.includes(".gov.lk") || url.includes(".lk")) && !seenUrls.has(url)) {
          seenUrls.add(url);
          results.push({
            title: org.title || "",
            url,
            snippet: org.snippet || "",
          });
        }
      }
    }
  }

  const topUrls = results.slice(0, 2).map((r) => r.url);
  const pageTexts = await Promise.all(
    topUrls.map(async (url) => {
      try {
        const jinaRes = await fetch(`https://r.jina.ai/${url}`, {
          signal: AbortSignal.timeout(8000),
        });
        if (jinaRes.ok) {
          const text = (await jinaRes.text()).slice(0, 6000);
          return { url, text };
        }
      } catch {
        // fallback to direct fetch
      }
      try {
        const directRes = await fetch(url, {
          headers: { "User-Agent": "Mozilla/5.0" },
          signal: AbortSignal.timeout(6000),
        });
        if (directRes.ok) {
          const html = await directRes.text();
          const text = html
            .replace(/<script[\s\S]*?<\/script>/gi, " ")
            .replace(/<style[\s\S]*?<\/style>/gi, " ")
            .replace(/<[^>]+>/g, " ")
            .replace(/\s+/g, " ")
            .trim()
            .slice(0, 6000);
          return { url, text };
        }
      } catch {
        // ignore
      }
      return { url, text: "" };
    })
  );

  return { results, pageTexts: pageTexts.filter((p) => p.text.length > 0) };
}
