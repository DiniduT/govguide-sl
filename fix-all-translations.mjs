import fs from "fs";
import path from "path";
import Groq from "groq-sdk";

// Load .env.local
const envPath = path.join(process.cwd(), ".env.local");
if (fs.existsSync(envPath)) {
  for (const line of fs.readFileSync(envPath, "utf-8").split(/\r?\n/)) {
    const m = line.match(/^([A-Z0-9_]+)=(.*)$/);
    if (m && !process.env[m[1]]) {
      process.env[m[1]] = m[2].trim().replace(/^["']|["']$/g, "");
    }
  }
}

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

const CP1252_REVERSE = new Map([
  [0x20ac, 0x80], [0x201a, 0x82], [0x0192, 0x83], [0x201e, 0x84],
  [0x2026, 0x85], [0x2020, 0x86], [0x2021, 0x87], [0x02c6, 0x88],
  [0x2030, 0x89], [0x0160, 0x8a], [0x2039, 0x8b], [0x0152, 0x8c],
  [0x017d, 0x8e], [0x2018, 0x91], [0x2019, 0x92], [0x201c, 0x93],
  [0x201d, 0x94], [0x2022, 0x95], [0x2013, 0x96], [0x2014, 0x97],
  [0x02dc, 0x98], [0x2122, 0x99], [0x0161, 0x9a], [0x203a, 0x9b],
  [0x0153, 0x9c], [0x017e, 0x9e], [0x0178, 0x9f],
]);

function charToByte(code) {
  if (code <= 0xff) return code;
  if (CP1252_REVERSE.has(code)) return CP1252_REVERSE.get(code);
  return null;
}

function repairMojibake(str) {
  if (typeof str !== "string") return str;
  let current = str;
  for (let pass = 0; pass < 3; pass++) {
    if (!/[\u00e0][\u00b6\u00b7\u00ae\u00af]/.test(current) && !/\u00c3/.test(current)) {
      break;
    }
    let out = "";
    let byteBuf = [];
    const flush = () => {
      if (byteBuf.length === 0) return;
      const buf = Buffer.from(byteBuf);
      const decoded = buf.toString("utf8");
      if (!decoded.includes("\uFFFD")) {
        out += decoded;
      } else {
        for (const b of byteBuf) out += String.fromCharCode(b);
      }
      byteBuf = [];
    };
    for (let i = 0; i < current.length; i++) {
      const b = charToByte(current.charCodeAt(i));
      if (b !== null) byteBuf.push(b);
      else {
        flush();
        out += current[i];
      }
    }
    flush();
    if (out !== current) current = out;
    else break;
  }
  return current;
}

function walkMojibake(node) {
  if (typeof node === "string") return repairMojibake(node);
  if (Array.isArray(node)) return node.map(walkMojibake);
  if (node && typeof node === "object") {
    const out = {};
    for (const [k, v] of Object.entries(node)) out[k] = walkMojibake(v);
    return out;
  }
  return node;
}

function needsSinhalaOrTamilTranslation(svc) {
  const siTitle = svc?.title?.si || "";
  const taTitle = svc?.title?.ta || "";
  const siDept = svc?.department?.si || "";
  const hasSinhala = /[\u0D80-\u0DFF]/.test(siTitle) && /[\u0D80-\u0DFF]/.test(siDept);
  const hasTamil = /[\u0B80-\u0BFF]/.test(taTitle);
  return !hasSinhala || !hasTamil;
}

async function translateMissingFields(svc) {
  const prompt = `Translate this Sri Lankan government service metadata accurately into natural Sinhala (si) and Tamil (ta). Keep proper acronyms like NIC, EPF, ETF, CEB, SLTDA, GSMB in brackets if helpful. Return ONLY valid JSON.
English Title: "${svc.title.en}"
English Department: "${svc.department.en}"
English Summary: "${svc.summary.en}"
English Processing Time: "${svc.estimated_processing_time?.en || ""}"

Return JSON:
{
  "title": { "si": "...", "ta": "..." },
  "department": { "si": "...", "ta": "..." },
  "summary": { "si": "...", "ta": "..." },
  "estimated_processing_time": { "si": "...", "ta": "..." }
}`;

  for (let attempt = 1; attempt <= 2; attempt++) {
    try {
      const res = await groq.chat.completions.create({
        model: "openai/gpt-oss-120b",
        messages: [
          { role: "system", content: "You are an official Sri Lankan trilingual translator (English, Sinhala, Tamil). Output ONLY valid JSON." },
          { role: "user", content: prompt },
        ],
        temperature: 0.2,
        max_completion_tokens: 2048,
      });
      const raw = (res.choices?.[0]?.message?.content || "").replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
      const parsed = JSON.parse(raw.slice(raw.indexOf("{"), raw.lastIndexOf("}") + 1));
      if (parsed?.title?.si) svc.title.si = parsed.title.si;
      if (parsed?.title?.ta) svc.title.ta = parsed.title.ta;
      if (parsed?.department?.si) svc.department.si = parsed.department.si;
      if (parsed?.department?.ta) svc.department.ta = parsed.department.ta;
      if (parsed?.summary?.si) svc.summary.si = parsed.summary.si;
      if (parsed?.summary?.ta) svc.summary.ta = parsed.summary.ta;
      if (parsed?.estimated_processing_time?.si) svc.estimated_processing_time.si = parsed.estimated_processing_time.si;
      if (parsed?.estimated_processing_time?.ta) svc.estimated_processing_time.ta = parsed.estimated_processing_time.ta;
      return true;
    } catch (e) {
      if ((e.message || "").includes("429")) {
        console.log("   ⏳ Rate limit, waiting 35s...");
        await sleep(35000);
      } else {
        break;
      }
    }
  }
  return false;
}

async function processFile(fileName) {
  const filePath = path.join(process.cwd(), "data", fileName);
  if (!fs.existsSync(filePath)) return;
  let data = walkMojibake(JSON.parse(fs.readFileSync(filePath, "utf-8")));
  const list = Array.isArray(data) ? data : data.services || [];

  let translatedCount = 0;
  for (let i = 0; i < list.length; i++) {
    if (needsSinhalaOrTamilTranslation(list[i])) {
      console.log(`🌐 Translating [${i + 1}/${list.length}]: ${list[i].title.en}...`);
      const ok = await translateMissingFields(list[i]);
      if (ok) {
        translatedCount++;
        fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
        await sleep(8000);
      }
    }
  }
  fs.writeFileSync(filePath, JSON.stringify(data, null, 2), "utf-8");
  console.log(`✅ Cleaned encoding & translated ${translatedCount} items in data/${fileName}`);
}

(async () => {
  await processFile("services.json");
  await processFile("pending_services.json");
})();
