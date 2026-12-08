import fs from "fs";
import path from "path";

function detectProperCategory(svc) {
  const text = `${svc.id} ${svc.title?.en || ""} ${svc.department?.en || ""}`.toLowerCase();

  if (/(timber|forest|coconut|agriculture|livestock|veterinary|ayurveda|health|medical|mining|environment|wildlife)/i.test(text)) {
    return "health-environment";
  }
  if (/(foreign-employment|slbfe|tourist|tourism|last-will|attestation|consular|legal|court|labour|epf|etf)/i.test(text)) {
    return "employment-legal";
  }
  if (/(driving|vehicle|motor|transport|revenue-license|emission)/i.test(text)) {
    return "vehicles";
  }
  if (/(passport|nic|national-identity|birth|marriage|death|voter|police-clearance|citizenship)/i.test(text)) {
    return "identity-civil";
  }
  if (/(business|company|tax|inland-revenue|tin|gem|co-operative|cooperative|standards|sls|customs|import|export|boI)/i.test(text)) {
    return "business-tax";
  }
  if (/(land|deed|title|survey|electricity|ceb|water|nwsdb|building|housing|municipal|urban)/i.test(text)) {
    return "land-utilities";
  }
  if (/(school|education|university|mahapola|scholarship|samurdhi|aswesuma|welfare|pension|exam)/i.test(text)) {
    return "welfare-education";
  }
  return svc.category || "identity-civil";
}

for (const fileName of ["services.json", "pending_services.json"]) {
  const filePath = path.join(process.cwd(), "data", fileName);
  if (!fs.existsSync(filePath)) continue;
  const raw = JSON.parse(fs.readFileSync(filePath, "utf8"));
  const list = Array.isArray(raw) ? raw : raw.services || [];
  for (const svc of list) {
    svc.category = detectProperCategory(svc);
  }
  fs.writeFileSync(filePath, JSON.stringify(raw, null, 2), "utf8");
  console.log("Categorized all items cleanly in data/" + fileName);
}
