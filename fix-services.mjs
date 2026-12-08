import fs from "fs";
import path from "path";
import Groq from "groq-sdk";

function loadEnv() {
  const envPath = path.join(process.cwd(), ".env.local");
  if (!fs.existsSync(envPath)) return;
  for (const line of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

loadEnv();

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const SERPER_API_KEY = process.env.SERPER_API_KEY;
const MODELS = ["openai/gpt-oss-120b", "openai/gpt-oss-20b"];

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

function cleanAndParseJson(raw) {
  const withoutThink = raw.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  const start = withoutThink.indexOf("{");
  const end = withoutThink.lastIndexOf("}");
  if (start === -1 || end === -1) throw new Error("No JSON found");
  return JSON.parse(withoutThink.slice(start, end + 1));
}

async function searchSerper(query) {
  if (!SERPER_API_KEY) return [];
  try {
    const endpoint = "https://" + "google." + "serper.dev" + "/search";
    const res = await fetch(endpoint, {
      method: "POST",
      headers: {
        "X-API-KEY": SERPER_API_KEY,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        q: `${query} Sri Lanka official procedure required documents form site:gov.lk`,
        gl: "lk",
        num: 5,
      }),
      signal: AbortSignal.timeout(8000),
    });
    if (!res.ok) return [];
    const data = await res.json();
    return (data.organic || []).filter((item) => {
      const u = (item.link || "").toLowerCase();
      return u.startsWith("http") && !u.endsWith(".pdf") && !u.includes("/procurement/");
    });
  } catch {
    return [];
  }
}

async function enrichService(svc) {
  const links = await searchSerper(svc.title.en);
  const verifiedUrls = links.map((l) => l.link).filter(Boolean);
  const ctx = links
    .slice(0, 4)
    .map((l, i) => `${i + 1}. ${l.title} (${l.link}): ${l.snippet}`)
    .join("\n");

  const prompt = `Enrich this Sri Lankan government service record with accurate, verified details in English (en), Sinhala (si), and Tamil (ta). Return ONLY a single valid JSON object.
Service Title: "${svc.title.en}"
Current Department: "${svc.department?.en || ""}"
Search Results:
${ctx}

Return JSON with this exact structure:
{
  "title": { "en": "...", "si": "...", "ta": "..." },
  "department": { "en": "Full Official Ministry/Department Name", "si": "...", "ta": "..." },
  "summary": { "en": "...", "si": "...", "ta": "..." },
  "official_portal_url": "MUST be one of the URLs from Search Results above",
  "downloads_page_url": "MUST be one of the URLs from Search Results above",
  "required_forms": [
    { "form_code": "Exact Form Code (never Official Form)", "form_name": { "en": "...", "si": "...", "ta": "..." } }
  ],
  "originals": { "en": ["..."], "si": ["..."], "ta": ["..."] },
  "certified_photocopies": { "en": ["..."], "si": ["..."], "ta": ["..."] },
  "steps": [
    { "office": { "en": "Specific Office / Stage 1", "si": "...", "ta": "..." }, "instruction": { "en": "2 sentences...", "si": "...", "ta": "..." } },
    { "office": { "en": "Specific Office / Stage 2", "si": "...", "ta": "..." }, "instruction": { "en": "2 sentences...", "si": "...", "ta": "..." } },
    { "office": { "en": "Specific Office / Stage 3", "si": "...", "ta": "..." }, "instruction": { "en": "2 sentences...", "si": "...", "ta": "..." } },
    { "office": { "en": "Specific Office / Stage 4", "si": "...", "ta": "..." }, "instruction": { "en": "2 sentences...", "si": "...", "ta": "..." } },
    { "office": { "en": "Specific Office / Stage 5", "si": "...", "ta": "..." }, "instruction": { "en": "2 sentences...", "si": "...", "ta": "..." } }
  ],
  "official_fees_lkr": { "en": ["..."], "si": ["..."], "ta": ["..."] },
  "estimated_processing_time": { "en": "...", "si": "...", "ta": "..." }
}`;

  for (const model of MODELS) {
    for (let attempt = 1; attempt <= 2; attempt++) {
      try {
        const completion = await groq.chat.completions.create({
          model,
          messages: [
            {
              role: "system",
              content:
                "You are a Sri Lankan Government Administrative Expert. Output ONLY valid JSON. Never use 'Official Form' or 'Check official portal'. Always provide 5 detailed steps with distinct per-step office titles.",
            },
            { role: "user", content: prompt },
          ],
          temperature: 0.2,
          max_completion_tokens: 4096,
        });
        const text = completion.choices?.[0]?.message?.content || "";
        if (!text) continue;
        const parsed = cleanAndParseJson(text);
        parsed._verifiedUrls = verifiedUrls;
        return parsed;
      } catch (err) {
        const msg = err.message || "";
        if (msg.includes("429")) {
          console.log(`   ⏳ Rate limit hit on ${model}, waiting 35s to retry...`);
          await sleep(35000);
        } else {
          console.warn(`   Model ${model} failed:`, msg.slice(0, 120));
          break;
        }
      }
    }
  }
  return null;
}

async function main() {
  const servicesPath = path.join(process.cwd(), "data", "services.json");
  const kb = JSON.parse(fs.readFileSync(servicesPath, "utf-8"));
  let upgradedCount = 0;

  for (let i = 0; i < kb.services.length; i++) {
    const svc = kb.services[i];
    const stepsJson = JSON.stringify(svc.step_by_step_process || []);
    const isBrokenPlaceholder =
      svc.department?.en === "Department of Co" ||
      (svc.department?.en || "").includes(".gov.lk") ||
      svc.estimated_processing_time?.en === "Check official portal" ||
      stepsJson.includes("Department of Co") ||
      stepsJson.includes("Gather supporting certificates");

    if (!isBrokenPlaceholder) continue;

    console.log(`🔧 Enriching [${i + 1}/${kb.services.length}]: ${svc.title.en}...`);
    const enriched = await enrichService(svc);
    if (enriched) {
      if (enriched.title?.en) svc.title = enriched.title;
      if (enriched.department?.en) svc.department = enriched.department;
      if (enriched.summary?.en) svc.summary = enriched.summary;

      const fallbackUrl = enriched._verifiedUrls?.[0] || svc.official_portal_url;
      svc.official_portal_url = enriched._verifiedUrls?.includes(enriched.official_portal_url)
        ? enriched.official_portal_url
        : fallbackUrl;

      if (Array.isArray(enriched.originals?.en) && enriched.originals.en.length >= 2) {
        svc.required_documents.originals = enriched.originals.en.map((t, idx) => ({
          id: `${svc.id}-orig-${idx + 1}`,
          label: {
            en: t,
            si: enriched.originals.si?.[idx] || t,
            ta: enriched.originals.ta?.[idx] || t,
          },
        }));
      }
      if (Array.isArray(enriched.certified_photocopies?.en)) {
        svc.required_documents.certified_photocopies =
          enriched.certified_photocopies.en.map((t, idx) => ({
            id: `${svc.id}-copy-${idx + 1}`,
            label: {
              en: t,
              si: enriched.certified_photocopies.si?.[idx] || t,
              ta: enriched.certified_photocopies.ta?.[idx] || t,
            },
          }));
      }
      if (Array.isArray(enriched.steps) && enriched.steps.length >= 2) {
        svc.step_by_step_process = enriched.steps.map((st, idx) => ({
          step: idx + 1,
          office: st.office || svc.department,
          instruction: st.instruction,
        }));
      }
      if (Array.isArray(enriched.required_forms) && enriched.required_forms.length > 0) {
        const validDl = enriched._verifiedUrls?.includes(enriched.downloads_page_url)
          ? enriched.downloads_page_url
          : fallbackUrl;
        svc.downloads_section = {
          section_title: svc.downloads_section?.section_title || {
            en: "Official Application Forms & Downloads",
            si: "නිල අයදුම්පත් සහ බාගත කිරීම්",
            ta: "அதிகாரப்பூர்வ விண்ணப்பப் படிவங்கள் & பதிவிறக்கங்கள்",
          },
          downloads_page_url: validDl,
          required_forms: enriched.required_forms,
        };
      }
      if (Array.isArray(enriched.official_fees_lkr?.en)) {
        svc.official_fees_lkr = enriched.official_fees_lkr;
      }
      if (enriched.estimated_processing_time?.en) {
        svc.estimated_processing_time = enriched.estimated_processing_time;
      }

      fs.writeFileSync(servicesPath, JSON.stringify(kb, null, 2), "utf-8");
      upgradedCount++;
      console.log(`   ✅ Saved! Waiting 35s before next service...`);
      await sleep(35000);
    }
  }

  console.log(`🎉 Done! Upgraded ${upgradedCount} broken services in data/services.json.`);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
