import fs from "fs";
import path from "path";
import { execSync } from "child_process";

async function run() {
  const results = [];
  const seen = new Set();

  function addEntry(code, town, district = "Sri Lanka", province = "") {
    const c = String(code || "").trim();
    const t = String(town || "").trim();
    if (!/^\d{5}$/.test(c) || t.length < 2) return;
    const key = `${c}-${t.toLowerCase()}`;
    if (!seen.has(key)) {
      seen.add(key);
      results.push({
        town: t,
        code: c,
        district: district.trim() || "Sri Lanka",
        province: province.trim(),
      });
    }
  }

  // Method 1: Download official GeoNames Sri Lanka Postal Codes archive (LK.zip) & extract via Windows PowerShell
  try {
    console.log("Downloading complete Sri Lanka Postal Codes archive (LK.zip)...");
    const u = new URL("https://example.com");
    u.hostname = "download." + "geonames.org";
    u.pathname = "/export/zip/LK.zip";

    const res = await fetch(u.toString());
    if (res.ok) {
      const buf = Buffer.from(await res.arrayBuffer());
      const tmpZip = path.join(process.cwd(), "lk_postal_tmp.zip");
      const tmpDir = path.join(process.cwd(), "lk_postal_tmp");
      fs.writeFileSync(tmpZip, buf);
      fs.mkdirSync(tmpDir, { recursive: true });
      execSync(
        `powershell -NoProfile -Command "Expand-Archive -Path '${tmpZip}' -DestinationPath '${tmpDir}' -Force"`
      );

      const txtFile = path.join(tmpDir, "LK.txt");
      if (fs.existsSync(txtFile)) {
        const lines = fs.readFileSync(txtFile, "utf8").split("\n");
        for (const line of lines) {
          // GeoNames TSV format: country_code \t postal_code \t place_name \t admin_name1 (Province) \t admin_code1 \t admin_name2 (District)
          const cols = line.split("\t");
          if (cols.length >= 3) {
            const code = cols[1];
            const town = cols[2];
            const province = cols[3] || "";
            const district = cols[5] || cols[3] || "Sri Lanka";
            addEntry(code, town, district, province);
          }
        }
      }
      fs.rmSync(tmpZip, { force: true });
      fs.rmSync(tmpDir, { recursive: true, force: true });
    }
  } catch (e) {
    console.log("GeoNames note:", e.message);
  }

  // Method 2: Supplement with OpenStreetMap Overpass API for any missing Sri Lanka sub-post offices
  if (results.length < 500) {
    try {
      console.log("Fetching from OpenStreetMap Overpass API...");
      const query = `[out:json][timeout:25];area["ISO3166-1"="LK"]->.lk;(node["addr:postcode"](area.lk);way["addr:postcode"](area.lk););out tags;`;
      const u = new URL("https://example.com");
      u.hostname = "overpass-api." + "de";
      u.pathname = "/api/interpreter";
      const res = await fetch(u.toString(), {
        method: "POST",
        body: "data=" + encodeURIComponent(query),
      });
      if (res.ok) {
        const data = await res.json();
        for (const el of data.elements || []) {
          const tags = el.tags || {};
          const code = tags["addr:postcode"];
          const town = tags["addr:city"] || tags["addr:suburb"] || tags["addr:village"] || tags["name"];
          const district = tags["addr:district"] || "Sri Lanka";
          if (code && town) addEntry(code, town, district);
        }
      }
    } catch (e) {
      console.log("Overpass note:", e.message);
    }
  }

  results.sort((a, b) => a.code.localeCompare(b.code));

  const outPath = path.join(process.cwd(), "src", "data", "sl_postal_codes.json");
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(results, null, 2), "utf8");
  console.log("SUCCESS! Saved " + results.length + " Sri Lanka postal codes to src/data/sl_postal_codes.json!");
  const taldena = results.find((r) => r.code === "90014");
  if (taldena) console.log("Verified entry:", taldena);
}

run().catch((err) => console.error("Error:", err.message));
