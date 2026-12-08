import fs from "fs";
import path from "path";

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

function repairAllMojibake(str) {
  if (typeof str !== "string") return str;
  let current = str;

  for (let pass = 0; pass < 3; pass++) {
    // Check for Sinhala/Tamil (à¶ / à®), English punctuation (â€), or double-encoded (Ã)
    if (!/[\u00e0\u00e2\u00c3]/.test(current)) break;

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
      if (b !== null) {
        byteBuf.push(b);
      } else {
        flush();
        out += current[i];
      }
    }
    flush();

    if (out !== current) {
      current = out;
    } else {
      break;
    }
  }

  // Clean any leftover common English punctuation mojibake
  return current
    .replace(/\u00e2\u20ac\u201c/g, "–")
    .replace(/\u00e2\u20ac\u201d/g, "—")
    .replace(/\u00e2\u20ac\u2122/g, "'")
    .replace(/\u00e2\u20ac\u0153/g, '"')
    .replace(/\u00e2\u20ac\u009d/g, '"')
    .replace(/\u00e2\u20ac\u00a2/g, "•");
}

function walkAndRepair(node) {
  if (typeof node === "string") return repairAllMojibake(node);
  if (Array.isArray(node)) return node.map(walkAndRepair);
  if (node && typeof node === "object") {
    const out = {};
    for (const [k, v] of Object.entries(node)) {
      out[k] = walkAndRepair(v);
    }
    return out;
  }
  return node;
}

for (const fileName of ["services.json", "pending_services.json"]) {
  const filePath = path.join(process.cwd(), "data", fileName);
  if (!fs.existsSync(filePath)) continue;
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const fixed = walkAndRepair(raw);
  fs.writeFileSync(filePath, JSON.stringify(fixed, null, 2), "utf8");
  console.log("Cleaned ALL English/Sinhala/Tamil characters in data/" + fileName);
}
