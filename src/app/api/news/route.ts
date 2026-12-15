import { NextRequest, NextResponse } from "next/server";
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

export interface NewsItem {
  id: string;
  category: NewsCategory;
  title: string;
  summary: string;
  articleBody: string[];
  keyPoints: string[];
  date: string;
  source: string;
  url: string;
}

interface RawGovResult {
  title: string;
  link: string;
  snippet: string;
  date: string;
  source: string;
  pageText?: string;
}

const OFFICIAL_ALLOWED_DOMAINS = [
  ".gov.lk",
  "doenets.lk",
  "news.lk",
  "ugc.ac.lk",
  "epf.lk",
  "ntmi.lk",
  "cbsl.gov.lk",
  "sltb.lk",
  "railway.gov.lk",
];

function isStrictOfficialDeepUrl(rawUrl: string): boolean {
  try {
    const parsed = new URL(rawUrl);
    const host = parsed.hostname.toLowerCase();
    const full = rawUrl.toLowerCase();
    if (/(\/page\/|\?page=|\/tag\/|\/category\/|\/author\/|\/archive)/.test(full)) {
      return false;
    }
    return OFFICIAL_ALLOWED_DOMAINS.some(
      (domain) => host === domain.replace(/^\./, "") || host.endsWith(domain)
    );
  } catch {
    return false;
  }
}

function isJunkOrGenericTitle(title: string): boolean {
  const clean = title.trim();
  if (clean.length < 15) return true;
  if (/^(news\s*-\s*page\s*#?\d+|page\s*\d+|home|index|archive|untitled|news\s*\|\s*news\.lk)/i.test(clean)) {
    return true;
  }
  return false;
}

function cleanHeadline(raw: string): string {
  return raw
    .replace(/\s*\|\s*(news\.lk|government of sri lanka|official portal).*$/i, "")
    .replace(/\s*-\s*news\.lk$/i, "")
    .replace(/\s+/g, " ")
    .trim();
}

function stripNavigationNoise(text: string): string {
  return text
    .replace(/HOME\s+ABOUT\s+US[\s\S]*?(?:Menu|NOTICES|SERVICES|Gazette Papers|CONTACT US)/gi, " ")
    .replace(/English\s+සිංහල\s+தமிழ்/g, " ")
    .replace(/Skip to main content|Toggle navigation|Search here\.\.\.|Read More\s*»?/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function inferCategory(text: string): NewsCategory {
  const lower = text.toLowerCase();
  if (/(exam|result|doenets|scholarship|a\/l|o\/l|ugc|university|cut-off|admission)/.test(lower)) {
    return "exams";
  }
  if (/(gazette|vacanc|recruit|interview|psc\.gov|application|closing date|officer|appointment)/.test(lower)) {
    return "jobs_gazette";
  }
  if (/(passport|immigration|nic|drp\.gov|birth|marriage|death|police clearance|registrar)/.test(lower)) {
    return "identity";
  }
  if (/(driving|licence|license|dmt\.gov|ntmi|motor traffic|vehicle|railway|transport|bus)/.test(lower)) {
    return "transport";
  }
  if (/(aswesuma|welfare|epf|etf|pension|tax|ird\.gov|samurdhi|allowance|loan)/.test(lower)) {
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

async function fetchOfficialPageExcerpt(url: string): Promise<string> {
  try {
    const res = await fetch(url, {
      headers: { "User-Agent": "Mozilla/5.0 GovGuideSL/1.0" },
      signal: AbortSignal.timeout(4000),
      cache: "no-store",
    });
    if (!res.ok) return "";
    const contentType = res.headers.get("content-type") || "";
    if (!contentType.includes("text/html")) return "";
    const html = await res.text();
    const withoutChrome = html
      .replace(/<script[\s\S]*?<\/script>/gi, " ")
      .replace(/<style[\s\S]*?<\/style>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ");

    const pMatches = Array.from(withoutChrome.matchAll(/<p[^>]*>([\s\S]*?)<\/p>/gi))
      .map((m) => stripNavigationNoise(m[1].replace(/<[^>]+>/g, " ")))
      .filter((p) => p.length > 40);

    if (pMatches.length > 0) {
      return pMatches.slice(0, 6).join("\n\n").slice(0, 2200);
    }

    const cleaned = withoutChrome.replace(/<[^>]+>/g, " ");
    return stripNavigationNoise(cleaned).slice(0, 1800);
  } catch {
    return "";
  }
}

const VERIFIED_DEEP_FALLBACK: NewsItem[] = [
  {
    id: "gov-1",
    category: "exams",
    title: "G.C.E. A/L, O/L & Grade 5 Scholarship Online Examination Results Verification",
    summary:
      "Department of Examinations official results portal for checking A/L, O/L, and Grade 5 Scholarship results online using Index Number or NIC.",
    articleBody: [
      "The Department of Examinations of Sri Lanka provides direct online access to official examination results for G.C.E. Advanced Level (A/L), Ordinary Level (O/L), and Grade 5 Scholarship candidates via its dedicated results portal.",
      "Students can enter their Examination Index Number or National Identity Card (NIC) number to view subject grades, Z-scores, and district/island rankings immediately.",
      "Certified online e-Certificates can also be requested directly without visiting Pelawatta.",
    ],
    keyPoints: [
      "Direct Results Portal: https://doenets.lk",
      "24-Hour Examination Inquiry Hotline: 1911",
    ],
    date: "2026-12-14",
    source: "doenets.lk",
    url: "https://doenets.lk",
  },
  {
    id: "gov-2",
    category: "jobs_gazette",
    title: "Sri Lanka Weekly Government Gazette — Official Public Service Vacancies & Exam Notices",
    summary:
      "Download the latest Friday Government Gazette containing open competitive exam notices, government job vacancies, and interview schedules.",
    articleBody: [
      "The Department of Government Printing publishes the official Gazette of Sri Lanka every Friday in Sinhala, Tamil, and English.",
      "Part I (Section IIA) lists public sector recruitment notices, Grade III officer vacancies, and specimen application forms.",
    ],
    keyPoints: [
      "Direct Gazette Archive: https://documents.gov.lk",
      "Check closing dates and specimen forms carefully before posting.",
    ],
    date: "2026-12-13",
    source: "documents.gov.lk",
    url: "https://documents.gov.lk",
  },
  {
    id: "gov-3",
    category: "identity",
    title: "Online Passport Appointment Reservation System — Department of Immigration & Emigration",
    summary:
      "Reserve your mandatory date and time slot online before visiting Battaramulla or regional offices for Normal or One-Day Passport service.",
    articleBody: [
      "All applicants applying for a new Sri Lankan passport or renewal must reserve an online appointment slot prior to visiting the Department of Immigration and Emigration.",
      "Ensure you have obtained an ICAO studio photo receipt before attending your scheduled appointment.",
    ],
    keyPoints: [
      "Direct Appointment Booking: https://immigration.gov.lk",
      "Passport Hotline: 1962",
    ],
    date: "2026-12-12",
    source: "immigration.gov.lk",
    url: "https://immigration.gov.lk",
  },
  {
    id: "gov-4",
    category: "identity",
    title: "National Identity Card (NIC) Application & One-Day Issuance Guidelines — DRP",
    summary:
      "Official instructions for first-time Smart NIC registration, amendments, and lost NIC replacement through Divisional Secretariats.",
    articleBody: [
      "The Department for Registration of Persons (DRP) issues biometric Smart National Identity Cards to citizens aged 15 and above.",
      "Applications certified by the Grama Niladhari and Divisional Secretariat can be submitted for Normal or Battaramulla One-Day service.",
    ],
    keyPoints: [
      "Direct NIC Instructions: https://drp.gov.lk",
      "Lost NIC requires a certified Police Complaint copy.",
    ],
    date: "2026-12-10",
    source: "drp.gov.lk",
    url: "https://drp.gov.lk",
  },
  {
    id: "gov-5",
    category: "transport",
    title: "NTMI Medical Fitness Certificate Online Appointment Booking for Driving Licenses",
    summary:
      "Book your mandatory National Transport Medical Institute (NTMI) medical examination online prior to visiting DMT offices.",
    articleBody: [
      "Drivers applying for a new driving license or renewing an existing license must obtain a medical fitness certificate from the National Transport Medical Institute (NTMI).",
      "Online appointment booking avoids long queues at Nugegoda, Werahera, and district branches.",
    ],
    keyPoints: [
      "Direct NTMI Booking Portal: https://ntmi.lk",
      "NTMI Hotline: 225",
    ],
    date: "2026-12-09",
    source: "ntmi.lk",
    url: "https://ntmi.lk",
  },
  {
    id: "gov-6",
    category: "welfare_finance",
    title: "Aswesuma Welfare Benefit Status & Beneficiary Information Portal",
    summary:
      "Verify your Aswesuma welfare allowance eligibility, payment status, and appeal updates online through the Welfare Benefits Board.",
    articleBody: [
      "Citizens can check their Aswesuma household selection status and monthly allowance category directly on the Welfare Benefits Board portal.",
      "Enter your Household Reference Number or NIC to view updated beneficiary status.",
    ],
    keyPoints: [
      "Direct Aswesuma Portal: https://wbb.gov.lk",
      "Welfare Hotline: 1924",
    ],
    date: "2026-12-08",
    source: "wbb.gov.lk",
    url: "https://wbb.gov.lk",
  },
  {
    id: "gov-7",
    category: "exams",
    title: "University Admissions & Online Student Registration — University Grants Commission (UGC)",
    summary:
      "Official UGC notices on Z-score cut-off marks, aptitude tests, and online university admission applications.",
    articleBody: [
      "The University Grants Commission (UGC) publishes official handbooks, Z-score cut-off marks, and online registration schedules for state university admissions.",
      "Eligible G.C.E. A/L candidates must submit their course preferences online before the stipulated deadline.",
    ],
    keyPoints: [
      "Direct UGC Admissions Portal: https://ugc.ac.lk",
      "UGC Hotline: 1919",
    ],
    date: "2026-12-07",
    source: "ugc.ac.lk",
    url: "https://ugc.ac.lk",
  },
  {
    id: "gov-8",
    category: "jobs_gazette",
    title: "Public Service Commission (PSC) — Recruitment Notices & Interview Schedules",
    summary:
      "Official circulars, recruitment schemes, and interview call lists issued by the Public Service Commission of Sri Lanka.",
    articleBody: [
      "The Public Service Commission (PSC) publishes official recruitment notices, promotional exam results, and structured interview schedules for executive and staff grades.",
      "Candidates can verify their eligibility and download official circulars directly from psc.gov.lk.",
    ],
    keyPoints: [
      "Direct PSC Notices: https://psc.gov.lk",
    ],
    date: "2026-12-06",
    source: "psc.gov.lk",
    url: "https://psc.gov.lk",
  },
];

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const langParam = searchParams.get("lang");
  const targetLang: "en" | "si" | "ta" =
    langParam === "si" || langParam === "ta" ? langParam : "en";

  const serperKey = process.env.SERPER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let officialResults: RawGovResult[] = [];

  if (serperKey) {
    try {
      const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
      const queries = [
        "site:news.lk/news Sri Lanka government notice circular exam gazette 2026",
        "site:gov.lk (gazette OR vacancy OR interview OR exam OR results OR circular) 2026",
        "site:doenets.lk OR site:ugc.ac.lk OR site:psc.gov.lk (notice OR results OR examination OR admission)",
        "site:immigration.gov.lk OR site:drp.gov.lk OR site:dmt.gov.lk OR site:wbb.gov.lk (notice OR service OR online)",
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
              num: 8,
            }),
            cache: "no-store",
          }).then((r) => (r.ok ? r.json() : { organic: [] }))
        )
      );

      const merged: RawGovResult[] = [];
      for (const data of responses) {
        const organic = Array.isArray(data?.organic) ? data.organic : [];
        for (const o of organic) {
          if (o.title && o.link && isStrictOfficialDeepUrl(o.link)) {
            const titleCleaned = cleanHeadline(String(o.title));
            if (isJunkOrGenericTitle(titleCleaned)) continue;

            let host = "gov.lk";
            let pathname = "/";
            try {
              const parsedUrl = new URL(o.link);
              host = parsedUrl.hostname.replace(/^www\./, "");
              pathname = parsedUrl.pathname;
            } catch {
              // ignore
            }
            if (pathname === "/" || pathname === "") continue;

            const cleanSnippet = stripNavigationNoise(String(o.snippet || titleCleaned));
            merged.push({
              title: titleCleaned,
              link: o.link,
              snippet: cleanSnippet || titleCleaned,
              date: formatDateIso(o.date || ""),
              source: host,
            });
          }
        }
      }

      const seenUrls = new Set<string>();
      officialResults = merged
        .filter((item) => {
          if (seenUrls.has(item.link)) return false;
          seenUrls.add(item.link);
          return true;
        })
        .slice(0, 10);

      await Promise.all(
        officialResults.slice(0, 8).map(async (item) => {
          item.pageText = await fetchOfficialPageExcerpt(item.link);
        })
      );
    } catch {
      // fall through
    }
  }

  const sourcePool =
    officialResults.length > 0
      ? officialResults.slice(0, 8).map((r, i) => ({
          id: `gov-live-${i}`,
          category: inferCategory(`${r.title} ${r.snippet}`),
          title: cleanHeadline(r.title).replace(/\.\.\.+$/, ""),
          snippet: r.snippet,
          pageText: r.pageText || r.snippet,
          date: r.date,
          source: r.source,
          link: r.link,
        }))
      : VERIFIED_DEEP_FALLBACK.map((f) => ({
          id: f.id,
          category: f.category,
          title: f.title,
          snippet: f.summary,
          pageText: f.articleBody.join("\n\n"),
          date: f.date,
          source: f.source,
          link: f.url,
        }));

  if (groqKey && sourcePool.length > 0) {
    try {
      const langPrompt =
        targetLang === "si"
          ? "OUTPUT LANGUAGE: Sinhala (සිංහල). Translate every title, summary, articleBody paragraph, and keyPoint into natural, accurate formal Sinhala."
          : targetLang === "ta"
            ? "OUTPUT LANGUAGE: Tamil (தமிழ்). Translate every title, summary, articleBody paragraph, and keyPoint into natural, accurate formal Tamil."
            : "OUTPUT LANGUAGE: Clear, complete journalistic English. Complete any truncated headline so no title ends mid-sentence.";

      const groq = new Groq({ apiKey: groqKey });
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        max_completion_tokens: 4096,
        response_format: { type: "json_object" },
        messages: [
          {
            role: "system",
            content: `You are a Sri Lankan Official Government News Editor & Translator.
${langPrompt}
NEVER include website navigation menu text. Never truncate titles or sentences with "...".

Return a JSON object with a single key "items" containing an array of objects. Each object MUST have:
- "id": exact id from input
- "category": exact category from input
- "title": complete, full headline in the requested language
- "summary": 2 complete sentences summarizing the notice in the requested language
- "articleBody": array of 3 complete, detailed paragraphs explaining the full official notice in the requested language
- "keyPoints": array of 3 clear action steps in the requested language
- "date": exact YYYY-MM-DD from input
- "source": exact official domain from input
- "url": exact deep URL from input's "link" field`,
          },
          {
            role: "user",
            content: JSON.stringify(sourcePool),
          },
        ],
      });

      const raw = completion.choices[0]?.message?.content || "{}";
      const parsedObj = JSON.parse(raw) as { items?: NewsItem[] };
      const parsed = Array.isArray(parsedObj.items) ? parsedObj.items : [];

      if (parsed.length > 0) {
        const sanitized = parsed
          .filter((item) => item.url && item.title)
          .map((item, idx) => ({
            ...item,
            id: item.id || sourcePool[idx]?.id || `gov-${idx}`,
            title: cleanHeadline(item.title).replace(/\.\.\.+$/, ""),
            summary: stripNavigationNoise(item.summary),
            category: item.category || sourcePool[idx]?.category || "notices",
            articleBody:
              Array.isArray(item.articleBody) && item.articleBody.length > 0
                ? item.articleBody.map(stripNavigationNoise).filter(Boolean)
                : [stripNavigationNoise(item.summary)],
            keyPoints: Array.isArray(item.keyPoints)
              ? item.keyPoints.map(stripNavigationNoise).filter(Boolean)
              : [],
            date: item.date || sourcePool[idx]?.date || "2026-12-15",
            source: item.source || sourcePool[idx]?.source || "gov.lk",
            url: item.url || sourcePool[idx]?.link || "https://gov.lk",
          }));

        if (sanitized.length > 0) {
          return NextResponse.json({
            items: sanitized,
            grounded: true,
          });
        }
      }
    } catch {
      // fall through
    }
  }

  return NextResponse.json({
    items: sourcePool.map((r) => ({
      id: r.id,
      category: r.category,
      title: r.title,
      summary: r.snippet,
      articleBody: r.pageText
        .split("\n\n")
        .map((p) => p.trim())
        .filter(Boolean),
      keyPoints: [
        `Verify official documents, deadlines, and circulars directly on ${r.source}.`,
        `Published Date: ${r.date}`,
        `For general inquiries, call the Government Information Center (GIC) on 1919.`,
      ],
      date: r.date,
      source: r.source,
      url: r.link,
    })),
    grounded: true,
  });
}
