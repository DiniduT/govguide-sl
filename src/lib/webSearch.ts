import { searchGoogleSriLanka } from "@/lib/groqAi";

export interface WebSearchResult {
  title: string;
  url: string;
  snippet: string;
}

/**
 * Searches official Sri Lankan government sites (.gov.lk) using
 * Google Search via Serper (SERPER_API_KEY) + Jina Reader and curated portals.
 */
export async function searchGovLk(
  query: string,
  limit = 5
): Promise<WebSearchResult[]> {
  const cleanQuery = query.replace(/[&/\\|]+/g, " ").replace(/\s+/g, " ").trim();

  try {
    const { results } = await searchGoogleSriLanka(cleanQuery);
    if (results.length > 0) {
      return results.slice(0, limit);
    }
  } catch (err) {
    console.warn("searchGoogleSriLanka fallback:", err);
  }

  // Fallback 3: Curated official Sri Lankan government portals
  const lower = cleanQuery.toLowerCase();
  const govPortals: Array<{ keywords: string[]; title: string; url: string; snippet: string }> = [
    {
      keywords: ["gem", "jewellery", "jewelry", "ngja", "lapidary"],
      title: "National Gem and Jewellery Authority (NGJA)",
      url: "https://ngja.gov.lk",
      snippet: "Gem dealer license registration, renewal, gem mining license, and export certification.",
    },
    {
      keywords: ["fisheries", "fisherman", "fishing", "boat"],
      title: "Department of Fisheries and Aquatic Resources",
      url: "https://www.fisheriesdept.gov.lk",
      snippet: "Fisherman identity card, fishing boat registration, and fisheries permits.",
    },
    {
      keywords: ["timber", "forest", "tree", "logging"],
      title: "Department of Forest Conservation",
      url: "https://www.forestdept.gov.lk",
      snippet: "Timber transport permits and forest conservation clearances.",
    },
    {
      keywords: ["environment", "cea", "epl", "environmental protection"],
      title: "Central Environmental Authority (CEA)",
      url: "https://www.cea.lk",
      snippet: "Environmental Protection License (EPL) and EIA clearances.",
    },
    {
      keywords: ["tourism", "hotel", "sltda", "guesthouse"],
      title: "Sri Lanka Tourism Development Authority (SLTDA)",
      url: "https://www.sltda.gov.lk",
      snippet: "Tourist hotel, guesthouse, and travel agency registration and licensing.",
    },
    {
      keywords: ["sls", "slsi", "standards", "product certification", "quality"],
      title: "Sri Lanka Standards Institution (SLSI)",
      url: "https://slsi.lk",
      snippet: "SLS product certification, ISO certification, and quality standards.",
    },
    {
      keywords: ["import", "export", "imexport", "customs", "tariff"],
      title: "Department of Imports and Exports Control",
      url: "https://www.imexport.gov.lk",
      snippet: "Import and export licenses, permits, and controller approvals in Sri Lanka.",
    },
    {
      keywords: ["tea", "tea board", "ceylon tea"],
      title: "Sri Lanka Tea Board",
      url: "https://www.srilankateaboard.lk",
      snippet: "Tea exporter registration, factory registration, and Ceylon Tea certification.",
    },
    {
      keywords: ["mining", "gsmb", "quarry", "sand", "mineral", "artisanal"],
      title: "Geological Survey and Mines Bureau (GSMB)",
      url: "https://www.gsmb.gov.lk",
      snippet: "Artisanal and industrial mining license registration, exploration, and mineral transport permits.",
    },
    {
      keywords: ["last will", "will", "safe custody", "deed", "land registry", "registrar general", "rgd", "birth certificate", "name change", "marriage certificate", "death certificate"],
      title: "Registrar General's Department (RGD)",
      url: "https://www.rgd.gov.lk",
      snippet: "Birth certificate name changes and amendments, last will registration, safe custody of wills, deed registration, and land registry services.",
    },
    {
      keywords: ["customs", "duty", "cargo", "freight", "import clearance", "export clearance"],
      title: "Sri Lanka Customs",
      url: "https://www.customs.gov.lk",
      snippet: "Customs declarations, tariff schedules, import/export clearance, and baggage rules.",
    },
    {
      keywords: ["excise", "liquor", "tobacco", "distillery"],
      title: "Department of Excise",
      url: "https://www.excise.gov.lk",
      snippet: "Excise licenses, liquor permits, and revenue compliance.",
    },
    {
      keywords: ["survey", "plan", "land survey", "cadastral", "bim saviya"],
      title: "Survey Department of Sri Lanka",
      url: "https://www.survey.gov.lk",
      snippet: "Land surveying, certified survey plans, and Bim Saviya title registration.",
    },
    {
      keywords: ["labour", "epf", "etf", "employment", "workplace", "gratuity"],
      title: "Department of Labour",
      url: "https://www.labourdept.gov.lk",
      snippet: "Labour law compliance, EPF/ETF registration, and industrial dispute resolution.",
    },
    {
      keywords: ["agriculture", "seed", "pesticide", "fertilizer", "farming"],
      title: "Department of Agriculture",
      url: "https://www.doa.gov.lk",
      snippet: "Agricultural permits, seed certification, and pesticide registration.",
    },
    {
      keywords: ["immigration", "passport", "visa", "emigration", "dual citizenship"],
      title: "Department of Immigration and Emigration",
      url: "https://www.immigration.gov.lk",
      snippet: "Sri Lankan passport applications, visas, residence permits, and dual citizenship.",
    },
    {
      keywords: ["nic", "identity card", "drp", "registration of persons"],
      title: "Department for Registration of Persons (DRP)",
      url: "https://www.drp.gov.lk",
      snippet: "National Identity Card (NIC) new applications, renewals, and replacements.",
    },
    {
      keywords: ["driving license", "driving", "vehicle", "dmt", "motor traffic", "revenue license"],
      title: "Department of Motor Traffic (DMT)",
      url: "https://dmt.gov.lk",
      snippet: "Driving licenses, vehicle registration, transfers, and motor traffic services.",
    },
    {
      keywords: ["tax", "tin", "vat", "ird", "inland revenue", "income tax"],
      title: "Inland Revenue Department (IRD)",
      url: "https://www.ird.gov.lk",
      snippet: "Taxpayer Identification Number (TIN), income tax, VAT, and e-Services.",
    },
    {
      keywords: ["company", "business registration", "eroc", "roc", "drc", "incorporation"],
      title: "Department of Registrar of Companies (DRC)",
      url: "https://www.drc.gov.lk",
      snippet: "Company incorporation, name reservation, and annual returns via eROC.",
    },
    {
      keywords: ["boi", "investment", "investor", "free trade zone"],
      title: "Board of Investment of Sri Lanka (BOI)",
      url: "https://investsrilanka.com",
      snippet: "Foreign and local investment approvals, BOI project registration, and incentives.",
    },
    {
      keywords: ["police", "clearance", "crime", "complaint", "traffic fine"],
      title: "Sri Lanka Police",
      url: "https://www.police.lk",
      snippet: "Police clearance certificates, online complaints, and public safety services.",
    },
    {
      keywords: ["foreign affairs", "attestation", "consular", "embassy", "apostille"],
      title: "Ministry of Foreign Affairs",
      url: "https://mfa.gov.lk",
      snippet: "Document attestation, consular services, and diplomatic missions.",
    },
    {
      keywords: ["foreign employment", "slbfe", "migrant", "overseas job"],
      title: "Sri Lanka Bureau of Foreign Employment (SLBFE)",
      url: "https://www.slbfe.lk",
      snippet: "Foreign employment registration, welfare insurance, and licensed agencies.",
    },
    {
      keywords: ["water", "nwsdb", "waterboard", "water connection", "water bill"],
      title: "National Water Supply & Drainage Board (NWSDB)",
      url: "https://www.waterboard.lk",
      snippet: "New water supply connections, billing, and water quality services.",
    },
    {
      keywords: ["electricity", "ceb", "power", "meter", "solar", "net metering"],
      title: "Ceylon Electricity Board (CEB)",
      url: "https://ceb.lk",
      snippet: "New electricity connections, solar net metering, and billing services.",
    },
    {
      keywords: ["nmra", "medicine", "drug", "pharmacy", "cosmetic", "medical device"],
      title: "National Medicines Regulatory Authority (NMRA)",
      url: "https://nmra.gov.lk",
      snippet: "Medicine, pharmacy, cosmetic, and medical device registration and licensing.",
    },
    {
      keywords: ["ayurveda", "indigenous medicine", "herbal"],
      title: "Department of Ayurveda",
      url: "https://www.ayurveda.gov.lk",
      snippet: "Ayurvedic doctor registration, herbal product licensing, and clinics.",
    },
    {
      keywords: ["exam", "o/l", "a/l", "doenets", "examinations", "gce"],
      title: "Department of Examinations",
      url: "https://www.doenets.lk",
      snippet: "GCE O/L, A/L results, certificate verification, and examination applications.",
    },
    {
      keywords: ["university", "ugc", "higher education", "degree"],
      title: "University Grants Commission (UGC)",
      url: "https://www.ugc.ac.lk",
      snippet: "University admissions, degree recognition, and higher education.",
    },
    {
      keywords: ["uda", "urban development", "building plan", "development permit"],
      title: "Urban Development Authority (UDA)",
      url: "https://www.uda.gov.lk",
      snippet: "Development permits, building approvals, and urban planning clearances.",
    },
    {
      keywords: ["wildlife", "dwc", "safari", "national park", "elephant"],
      title: "Department of Wildlife Conservation",
      url: "https://www.dwc.gov.lk",
      snippet: "National park permits, wildlife conservation, and research clearances.",
    },
    {
      keywords: ["central bank", "cbsl", "exchange", "remittance", "banking"],
      title: "Central Bank of Sri Lanka (CBSL)",
      url: "https://www.cbsl.gov.lk",
      snippet: "Monetary policy, exchange control, financial regulation, and sovereign bonds.",
    },
    {
      keywords: ["consumer", "caa", "price", "complaint", "warranty"],
      title: "Consumer Affairs Authority (CAA)",
      url: "https://www.caa.gov.lk",
      snippet: "Consumer complaints, price controls, and fair trade enforcement.",
    },
    {
      keywords: ["pension", "widow", "orphan", "w&op", "retire"],
      title: "Department of Pensions",
      url: "https://www.pensions.gov.lk",
      snippet: "Public service pensions, W&OP registration, and life certificates.",
    },
    {
      keywords: ["samurdhi", "aswesuma", "welfare", "subsidy", "allowance"],
      title: "Department of Samurdhi Development",
      url: "https://www.samurdhi.gov.lk",
      snippet: "Samurdhi and social welfare assistance programs.",
    },
    {
      keywords: ["archaeology", "archaeological", "heritage", "filming", "monument", "sigiriya"],
      title: "Department of Archaeology",
      url: "https://www.archaeology.gov.lk",
      snippet: "Archaeological site photography, video filming permits, and heritage clearances.",
    },
    {
      keywords: ["health", "hygiene", "food", "phi", "sanitary", "hospital", "clinic"],
      title: "Ministry of Health",
      url: "https://www.health.gov.lk",
      snippet: "Public health, food hygiene certificates, PHI inspections, and medical services.",
    },
    {
      keywords: ["co-operative", "cooperative", "coop", "society", "sanasa"],
      title: "Department of Co-operative Development",
      url: "https://www.coop.gov.lk",
      snippet: "Co-operative society registration, bylaws approval, and audit services.",
    },
    {
      keywords: ["private security", "security agency", "psala", "public security"],
      title: "Ministry of Public Security",
      url: "https://www.pubsec.gov.lk",
      snippet: "Private security agency licensing, registration, and renewal.",
    },
    {
      keywords: ["voter", "election", "electoral", "polling", "name inclusion"],
      title: "Election Commission of Sri Lanka",
      url: "https://eservices.elections.gov.lk/pages/myVoterRegistration.aspx",
      snippet: "Verify voter registration, check electoral register, and apply for name inclusion.",
    },
    {
      keywords: ["trade license", "local council", "municipal", "pradeshiya", "urban council"],
      title: "Local Government Authority (Municipal / Urban Council / Pradeshiya Sabha)",
      url: "https://www.lgpc.gov.lk",
      snippet: "Annual Trade License renewal, business premises inspection, and local authority tax payments.",
    },
    {
      keywords: ["mahapola", "bursary", "scholarship", "university", "ugc"],
      title: "Mahapola Higher Education Scholarship Trust Fund",
      url: "https://www.mahapola.lk",
      snippet: "Apply for Mahapola Higher Education Scholarship and University Bursary through the Mahapola Trust Fund and your university Student Welfare Division.",
    },
    {
      keywords: ["school", "grade 1", "admission", "education"],
      title: "Ministry of Education Sri Lanka",
      url: "https://moe.gov.lk",
      snippet: "Official guidelines, circulars, and application forms for Government School Admissions (Grade 1 & Transfers).",
    },
    {
      keywords: ["epf", "provident"],
      title: "Employees' Provident Fund (Central Bank of Sri Lanka)",
      url: "https://epf.lk",
      snippet: "EPF balance inquiry, refund claims, and member registration.",
    },
    {
      keywords: ["etf", "trust fund"],
      title: "Employees' Trust Fund Board",
      url: "https://etfb.lk",
      snippet: "ETF member claims, balance check, and employer services.",
    },
    {
      keywords: ["passport", "visa", "immigration", "citizenship"],
      title: "Department of Immigration and Emigration",
      url: "https://www.immigration.gov.lk/pages_e.php?id=24",
      snippet: "Official application forms and online appointments for passports, visas, and citizenship.",
    },
    {
      keywords: ["nic", "identity", "drp"],
      title: "Department for Registration of Persons",
      url: "https://drp.gov.lk/en/downloads.php",
      snippet: "Official NIC application forms and guidelines.",
    },
    {
      keywords: ["driving license", "revenue license", "vehicle", "dmt", "motor traffic"],
      title: "Department of Motor Traffic",
      url: "https://dmt.gov.lk",
      snippet: "Driving license, vehicle registration, and ownership transfer services.",
    },
    {
      keywords: ["tax", "tin", "ird", "revenue"],
      title: "Inland Revenue Department (IRD)",
      url: "https://ird.gov.lk",
      snippet: "Online TIN registration and tax e-Services.",
    },
    {
      keywords: ["farmer", "crop", "aaib", "agriculture"],
      title: "Agricultural and Agrarian Insurance Board (AAIB)",
      url: "https://aaib.gov.lk",
      snippet: "Farmer pension and crop insurance registration.",
    },
  ];

  const matched = govPortals.filter((p) =>
    p.keywords.some((kw) => lower.includes(kw))
  );
  if (matched.length > 0) {
    return matched.map((m) => ({ title: m.title, url: m.url, snippet: m.snippet }));
  }

  return [];
}
