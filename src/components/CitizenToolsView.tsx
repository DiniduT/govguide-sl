"use client";

import { useEffect, useState } from "react";
import {
  BellRing,
  Calculator,
  CalendarDays,
  Car,
  CheckCircle2,
  FileSpreadsheet,
  LocateFixed,
  Mail,
  PhoneCall,
  Plus,
  Search,
  Siren,
  Trash2,
} from "lucide-react";
import type { Language } from "@/lib/types";
import ALL_SL_POSTAL_CODES from "@/data/sl_postal_codes.json";
import { CitizenGlossaryCard } from "./CitizenGlossaryCard";

interface CitizenToolsViewProps {
  language: Language;
}

interface TrackedDoc {
  id: string;
  type: "Passport" | "Driving License" | "Revenue License" | "Other";
  label: string;
  expiryDate: string;
}

const EXPIRY_STORAGE_KEY = "govguide_doc_expiry_v1";

const SL_POSTAL_DIRECTORY = ALL_SL_POSTAL_CODES as Array<{
  town: string;
  code: string;
  district: string;
  province: string;
}>;

const SL_EMERGENCY_HOTLINES = [
  {
    code: "119",
    title: {
      en: "Police Emergency",
      si: "පොලිස් හදිසි ඇමතුම්",
      ta: "காவல்துறை அவசர அழைப்பு",
    },
    desc: {
      en: "24/7 Sri Lanka Police Emergency",
      si: "පැය 24 පොලිස් හදිසි සේවාව",
      ta: "24 மணிநேர காவல்துறை சேவை",
    },
    urgent: true,
  },
  {
    code: "1990",
    title: {
      en: "Suwa Seriya Ambulance",
      si: "සුව සැරිය ගිලන් රථ සේවාව",
      ta: "சுவ செரிய அம்புலன்ஸ்",
    },
    desc: {
      en: "Free Emergency Ambulance Service",
      si: "නොමිලේ හදිසි ගිලන් රථ සේවාව",
      ta: "இலவச அவசர அம்புலன்ஸ் சேவை",
    },
    urgent: true,
  },
  {
    code: "110",
    title: {
      en: "Fire & Rescue Service",
      si: "ගිනි නිවීමේ සහ ගලවා ගැනීමේ සේවාව",
      ta: "தீயணைப்பு மற்றும் மீட்புப் படை",
    },
    desc: {
      en: "Fire Brigade & Emergency Rescue",
      si: "හදිසි ගිනි නිවීමේ ඒකකය",
      ta: "தீயணைப்பு அவசர பிரிவு",
    },
    urgent: true,
  },
  {
    code: "1919",
    title: {
      en: "Government Information Center",
      si: "රාජ්‍ය තොරතුරු කේන්ද්‍රය",
      ta: "அரசாங்க தகவல் நிலையம்",
    },
    desc: {
      en: "All Government Services & Inquiries",
      si: "සියලුම රජයේ සේවා තොරතුරු",
      ta: "அனைத்து அரச சேவை தகவல்கள்",
    },
    urgent: false,
  },
  {
    code: "117",
    title: {
      en: "Disaster Management Center",
      si: "ආපදා කළමනාකරණ මධ්‍යස්ථානය",
      ta: "அனர்த்த முகாமைத்துவ நிலையம்",
    },
    desc: {
      en: "Floods, Landslides & Weather Alerts",
      si: "ගංවතුර, නායයෑම් සහ හදිසි ආපදා",
      ta: "வெள்ளம், மண்சரிவு அவசர உதவி",
    },
    urgent: false,
  },
  {
    code: "1938",
    title: {
      en: "Women & Child Helpline",
      si: "කාන්තා සහ ළමා උපකාරක සේවාව",
      ta: "பெண்கள் மற்றும் சிறுவர் உதவி",
    },
    desc: {
      en: "24/7 Confidential Support & Protection",
      si: "පැය 24 රහස්‍ය උපකාරක සේවාව",
      ta: "24 மணிநேர பாதுகாப்பு சேவை",
    },
    urgent: false,
  },
  {
    code: "1984",
    title: {
      en: "National Dangerous Drugs Control",
      si: "අන්තරායකර ඖෂධ පාලක මණ්ඩලය",
      ta: "போதைப்பொருள் தடுப்பு பிரிவு",
    },
    desc: {
      en: "Drug Prevention & Rehabilitation Help",
      si: "මත්ද්‍රව්‍ය නිවාරණ සහ පුනරුත්ථාපන සේවාව",
      ta: "போதைப்பொருள் தடுப்பு உதவி",
    },
    urgent: false,
  },
  {
    code: "1969",
    title: {
      en: "Expressway Emergency",
      si: "අධිවේගී මාර්ග හදිසි ඇමතුම්",
      ta: "அதிவேக நெடுஞ்சாலை அவசரம்",
    },
    desc: {
      en: "Southern / Central / Katunayake Expressways",
      si: "අධිවේගී මාර්ග හදිසි සහාය",
      ta: "அதிவேக நெடுஞ்சாலை உதவி",
    },
    urgent: false,
  },
  {
    code: "1912",
    title: {
      en: "Tourist Police & Help",
      si: "සංචාරක පොලිස් සහ උපකාරක සේවාව",
      ta: "சுற்றுலா காவல்துறை உதவி",
    },
    desc: {
      en: "24/7 Assistance for Local & Foreign Travelers",
      si: "දෙස් විදෙස් සංචාරකයින් සඳහා හදිසි සහාය",
      ta: "சுற்றுலாப் பயணிகளுக்கான அவசர உதவி",
    },
    urgent: false,
  },
  {
    code: "1987",
    title: {
      en: "CEB Electricity Breakdown",
      si: "විදුලිබල මණ්ඩල හදිසි බිඳවැටීම්",
      ta: "மின்சார சபை அவசர பிரிவு",
    },
    desc: {
      en: "Ceylon Electricity Board 24/7 Call Center",
      si: "ලංකා විදුලිබල මණ්ඩලය පැය 24 ඇමතුම්",
      ta: "இலங்கை மின்சார சபை 24 மணிநேர சேவை",
    },
    urgent: false,
  },
];

const UPCOMING_SL_HOLIDAYS = [
  { date: "2026-12-23", name: "Unduvap Full Moon Poya Day", type: "Poya & Bank Holiday" },
  { date: "2026-12-25", name: "Christmas Day", type: "Public & Bank Holiday" },
  { date: "2027-01-15", name: "Tamil Thai Pongal Day", type: "Public & Bank Holiday" },
  { date: "2027-01-22", name: "Duruthu Full Moon Poya Day", type: "Poya & Bank Holiday" },
  { date: "2027-02-04", name: "National Independence Day", type: "Public & Bank Holiday" },
  { date: "2027-02-20", name: "Navam Full Moon Poya Day", type: "Poya & Bank Holiday" },
];

const POYA_NAMES_LOC: Record<string, { si: string; ta: string }> = {
  duruthu: { si: "දුරුතු පුර පසළොස්වක පෝය දිනය", ta: "துருது பௌர்ணமி தினம்" },
  navam: { si: "නවම් පුර පසළොස්වක පෝය දිනය", ta: "நவம் பௌர்ணமி தினம்" },
  medin: { si: "මැදින් පුර පසළොස්වක පෝය දිනය", ta: "மெதின் பௌர்ணமி தினம்" },
  bak: { si: "බක් පුර පසළොස්වක පෝය දිනය", ta: "பக் பௌர்ணமி தினம்" },
  vesak: { si: "වෙසක් පුර පසළොස්වක පෝය දිනය", ta: "வெசாக் பௌர்ணமி தினம்" },
  poson: { si: "පොසොන් පුර පසළොස්වක පෝය දිනය", ta: "பொசன் பௌர்ணமி தினம்" },
  esala: { si: "ඇසළ පුර පසළොස්වක පෝය දිනය", ta: "எசல பௌர்ணமி தினம்" },
  nikini: { si: "නිකිණි පුර පසළොස්වක පෝය දිනය", ta: "நிக்கினி பௌர்ணமி தினம்" },
  binara: { si: "බිනර පුර පසළොස්වක පෝය දිනය", ta: "பினர பௌர்ணமி தினம்" },
  vap: { si: "වප් පුර පසළොස්වක පෝය දිනය", ta: "வப் பௌர்ணமி தினம்" },
  il: { si: "ඉල් පුර පසළොස්වක පෝය දිනය", ta: "இல் பௌர்ணமி தினம்" },
  unduvap: { si: "උඳුවප් පුර පසළොස්වක පෝය දිනය", ta: "உந்துவப் பௌர்ணமி தினம்" },
  adhi: { si: "අධි පුර පසළොස්වක පෝය දිනය", ta: "அதி பௌர்ணமி தினம்" },
};

function localizeHolidayName(enName: string, lang: Language): string {
  if (lang === "en") return enName;
  const lower = enName.toLowerCase();

  for (const [key, val] of Object.entries(POYA_NAMES_LOC)) {
    if (lower.includes(key) && lower.includes("poya")) {
      return val[lang];
    }
  }
  if (lower.includes("poya")) {
    return lang === "si" ? `${enName} (පෝය දිනය)` : `${enName} (பௌர்ணமி)`;
  }
  if (lower.includes("christmas")) {
    return lang === "si" ? "නත්තල් දිනය" : "நத்தார் தினம்";
  }
  if (lower.includes("thai pongal") || lower.includes("pongal")) {
    return lang === "si" ? "දෙමළ තෛපොංගල් දිනය" : "தைப்பொங்கல் தினம்";
  }
  if (lower.includes("independence")) {
    return lang === "si" ? "ජාතික නිදහස් දිනය" : "தேசிய சுதந்திர தினம்";
  }
  if (lower.includes("new year")) {
    return lang === "si" ? "සිංහල හා දෙමළ අලුත් අවුරුදු දිනය" : "சிங்கள தமிழ் புத்தாண்டு தினம்";
  }
  if (lower.includes("may day") || lower.includes("labour")) {
    return lang === "si" ? "ලෝක කම්කරු දිනය" : "மே தினம்";
  }
  if (lower.includes("good friday")) {
    return lang === "si" ? "මහ සිකුරාදා දිනය" : "புனித வெள்ளி";
  }
  if (lower.includes("deepavali") || lower.includes("diwali")) {
    return lang === "si" ? "දීපවාලි උත්සව දිනය" : "தீபாவளி தினம்";
  }
  if (lower.includes("fitr") || lower.includes("ramazan")) {
    return lang === "si" ? "ඊදුල් ෆිත්ර් (රාමසාන්) දිනය" : "ஈதுல் பித்ர் பெருநாள்";
  }
  if (lower.includes("adha") || lower.includes("hajj")) {
    return lang === "si" ? "ඊදුල් අල්හා (හජ්) දිනය" : "ஈதுல் அல்ஹா (ஹஜ்) பெருநாள்";
  }
  if (lower.includes("milad") || lower.includes("prophet")) {
    return lang === "si" ? "මිලාද්-උන්-නබි (නබි නායකතුමාගේ උපන් දිනය)" : "மீலாத்-உன்-நபி தினம்";
  }
  if (lower.includes("maha shivarathri") || lower.includes("sivarathri")) {
    return lang === "si" ? "මහා ශිවරාත්‍රී දිනය" : "மகா சிவராத்திரி தினம்";
  }
  return enName;
}

function localizeHolidayType(enType: string, lang: Language): string {
  if (lang === "en") return enType;
  if (enType.toLowerCase().includes("poya")) {
    return lang === "si" ? "පෝය සහ බැංකු නිවාඩු දිනය" : "பௌர்ணமி & வங்கி விடுமுறை";
  }
  return lang === "si" ? "රජයේ සහ බැංකු නිවාඩු දිනය" : "அரச மற்றும் வங்கி விடுமுறை";
}

const SL_DISTRICTS_LOC: Record<string, { si: string; ta: string }> = {
  colombo: { si: "කොළඹ", ta: "கொழும்பு" },
  gampaha: { si: "ගම්පහ", ta: "கம்பஹா" },
  kalutara: { si: "කළුතර", ta: "களுத்துறை" },
  kandy: { si: "මහනුවර", ta: "கண்டி" },
  matale: { si: "මාතලේ", ta: "மாத்தளை" },
  "nuwara eliya": { si: "නුවරඑළිය", ta: "நுவரெலியா" },
  galle: { si: "ගාල්ල", ta: "காலி" },
  matara: { si: "මාතර", ta: "மாத்தறை" },
  hambantota: { si: "හම්බන්තොට", ta: "அம்பாந்தோட்டை" },
  jaffna: { si: "යාපනය", ta: "யாழ்ப்பாணம்" },
  kilinochchi: { si: "කිලිනොච්චිය", ta: "கிளிநொச்சி" },
  mannar: { si: "මන්නාරම", ta: "மன்னார்" },
  vavuniya: { si: "වවුනියාව", ta: "வவுனியா" },
  mullaitivu: { si: "මුලතිව්", ta: "முல்லைத்தீவு" },
  batticaloa: { si: "මඩකලපුව", ta: "மட்டக்களப்பு" },
  ampara: { si: "අම්පාර", ta: "அம்பாறை" },
  trincomalee: { si: "ත්‍රිකුණාමලය", ta: "திருகோணமலை" },
  kurunegala: { si: "කුරුණෑගල", ta: "குருநாகல்" },
  puttalam: { si: "පුත්තලම", ta: "புத்தளம்" },
  anuradhapura: { si: "අනුරාධපුරය", ta: "அனுராதபுரம்" },
  polonnaruwa: { si: "පොළොන්නරුව", ta: "பொலன்னறுவை" },
  badulla: { si: "බදුල්ල", ta: "பதுளை" },
  monaragala: { si: "මොණරාගල", ta: "மொனராகலை" },
  ratnapura: { si: "රත්නපුර", ta: "இரத்தினபுரி" },
  kegalle: { si: "කෑගල්ල", ta: "கேகாலை" },
};

const SL_PROVINCES_LOC: Record<string, { si: string; ta: string }> = {
  western: { si: "බස්නාහිර පළාත", ta: "மேல் மாகாணம்" },
  central: { si: "මධ්‍යම පළාත", ta: "மத்திய மாகாணம்" },
  southern: { si: "දකුණු පළාත", ta: "தென் மாகாணம்" },
  northern: { si: "උතුරු පළාත", ta: "வட மாகாணம்" },
  eastern: { si: "නැගෙනහිර පළාත", ta: "கிழக்கு மாகாணம்" },
  "north western": { si: "වයඹ පළාත", ta: "வடமேல் மாகாணம்" },
  "north central": { si: "උතුරු මැද පළාත", ta: "வடமத்திய மாகாணம்" },
  uva: { si: "ඌව පළාත", ta: "ஊவா மாகாணம்" },
  sabaragamuwa: { si: "සබරගමුව පළාත", ta: "சப்ரகமுவ மாகாணம்" },
};

function localizeDistrict(enDist: string, lang: Language): string {
  const clean = enDist.replace(/District/gi, "").trim();
  if (lang === "en") return `${clean} District`;
  const found = SL_DISTRICTS_LOC[clean.toLowerCase()];
  if (found) {
    return lang === "si" ? `${found.si} දිස්ත්‍රික්කය` : `${found.ta} மாவட்டம்`;
  }
  return `${clean} District`;
}

function localizeProvince(enProv: string, lang: Language): string {
  const clean = enProv.replace(/Province/gi, "").trim();
  if (!clean) return "";
  if (lang === "en") return `${clean} Province`;
  const found = SL_PROVINCES_LOC[clean.toLowerCase()];
  return found ? found[lang] : `${clean} Province`;
}

const EXACT_TOWN_NAMES: Record<string, { si: string; ta: string }> = {
  colombo: { si: "කොළඹ", ta: "கொழும்பு" },
  fort: { si: "කොටුව", ta: "கோட்டை" },
  "slave island": { si: "කොම්පඤ්ඤවීදිය", ta: "கொம்பனித்தெரு" },
  kollupitiya: { si: "කොල්ලුපිටිය", ta: "கொள்ளுப்பிட்டி" },
  colpetty: { si: "කොල්ලුපිටිය", ta: "கொள்ளுப்பிட்டி" },
  bambalapitiya: { si: "බම්බලපිටිය", ta: "பம்பலப்பிட்டி" },
  wellawatte: { si: "වැල්ලවත්ත", ta: "வெள்ளவத்தை" },
  dehiwala: { si: "දෙහිවල", ta: "தெஹிவளை" },
  "mount lavinia": { si: "ගල්කිස්ස", ta: "கல்கிசை" },
  moratuwa: { si: "මොරටුව", ta: "மொரட்டுவை" },
  nugegoda: { si: "නුගේගොඩ", ta: "நுகேகொடை" },
  maharagama: { si: "මහරගම", ta: "மகரகம" },
  kotte: { si: "කෝට්ටේ", ta: "கோட்டை" },
  battaramulla: { si: "බත්තරමුල්ල", ta: "பத்தரமுல்லை" },
  kaduwela: { si: "කඩුවෙල", ta: "கடுவெல" },
  homagama: { si: "හෝමාගම", ta: "ஹோமாகம" },
  piliyandala: { si: "පිළියන්දල", ta: "பிலியந்தலை" },
  gampaha: { si: "ගම්පහ", ta: "கம்பஹா" },
  negombo: { si: "මීගමුව", ta: "நீர்கொழும்பு" },
  kelaniya: { si: "කැලණිය", ta: "களனி" },
  wattala: { si: "වත්තල", ta: "வத்தளை" },
  jaela: { si: "ජා-ඇල", ta: "ஜா-எல" },
  "ja-ela": { si: "ජා-ඇල", ta: "ஜா-எல" },
  minuwangoda: { si: "මිනුවන්ගොඩ", ta: "மினுவாங்கொடை" },
  mirigama: { si: "මීරිගම", ta: "மீரிகம" },
  kalutara: { si: "කළුතර", ta: "களுத்துறை" },
  panadura: { si: "පානදුර", ta: "பாணந்துறை" },
  horana: { si: "හොරණ", ta: "ஹொரணை" },
  beruwala: { si: "බේරුවල", ta: "பேருவளை" },
  kandy: { si: "මහනුවර", ta: "கண்டி" },
  peradeniya: { si: "පේරාදෙණිය", ta: "பேராதனை" },
  gampola: { si: "ගම්පොළ", ta: "கம்பளை" },
  nawalapitiya: { si: "නාවලපිටිය", ta: "நாவலப்பிட்டி" },
  katugastota: { si: "කටුගස්තොට", ta: "கட்டுகஸ்தோட்டை" },
  matale: { si: "මාතලේ", ta: "மாத்தளை" },
  dambulla: { si: "දඹුල්ල", ta: "தம்புள்ளை" },
  "nuwara eliya": { si: "නුවරඑළිය", ta: "நுவரெலியா" },
  hatton: { si: "හැටන්", ta: "ஹட்டன்" },
  galle: { si: "ගාල්ල", ta: "காலி" },
  ambalangoda: { si: "අම්බලන්ගොඩ", ta: "அம்பலாங்கொடை" },
  hikkaduwa: { si: "හික්කඩුව", ta: "ஹிக்கடுவை" },
  matara: { si: "මාතර", ta: "மாத்தறை" },
  weligama: { si: "වැලිගම", ta: "வெலிகம" },
  hambantota: { si: "හම්බන්තොට", ta: "அம்பாந்தோட்டை" },
  tangalle: { si: "තංගල්ල", ta: "தங்காலை" },
  jaffna: { si: "යාපනය", ta: "யாழ்ப்பாணம்" },
  chavakachcheri: { si: "චාවකච්චේරි", ta: "சாவகச்சேரி" },
  pointpedro: { si: "පේදුරුතුඩුව", ta: "பருத்தித்துறை" },
  "point pedro": { si: "පේදුරුතුඩුව", ta: "பருத்தித்துறை" },
  kilinochchi: { si: "කිලිනොච්චිය", ta: "கிளிநொச்சி" },
  mannar: { si: "මන්නාරම", ta: "மன்னார்" },
  vavuniya: { si: "වවුනියාව", ta: "வவுனியா" },
  mullaitivu: { si: "මුලතිව්", ta: "முல்லைத்தீவு" },
  batticaloa: { si: "මඩකලපුව", ta: "மட்டக்களப்பு" },
  ampara: { si: "අම්පාර", ta: "அம்பாறை" },
  kalmunai: { si: "කල්මුණේ", ta: "கல்முனை" },
  trincomalee: { si: "ත්‍රිකුණාමලය", ta: "திருகோணமலை" },
  kurunegala: { si: "කුරුණෑගල", ta: "குருநாகல்" },
  kuliyapitiya: { si: "කුලියාපිටිය", ta: "குளியாப்பிட்டிய" },
  narammala: { si: "නාරම්මල", ta: "நாரம்மலை" },
  wariyapola: { si: "වාරියපොළ", ta: "வாரியபொல" },
  pannala: { si: "පන්නල", ta: "பன்னலை" },
  hettipola: { si: "හෙට්ටිපොළ", ta: "ஹெட்டிபொல" },
  bingiriya: { si: "බිංගිරිය", ta: "பிங்கிரிய" },
  mawathagama: { si: "මාවතගම", ta: "மாவத்தகம" },
  polgahawela: { si: "පොල්ගහවෙල", ta: "பொல்கஹவெல" },
  alawwa: { si: "අලව්ව", ta: "அலவ்வ" },
  nikaweratiya: { si: "නිකවැරටිය", ta: "நிக்கவெரட்டிய" },
  galgamuwa: { si: "ගල්ගමුව", ta: "கல்கமுவ" },
  kudagalgamuwa: { si: "කුඩාගල්ගමුව", ta: "குடாகல்கமுவ" },
  minhettiya: { si: "මින්හෙට්ටිය", ta: "மின்ஹெட்டிய" },
  doratiyawa: { si: "දොරටියාව", ta: "தொரட்டியாவ" },
  puttalam: { si: "පුත්තලම", ta: "புத்தளம்" },
  chilaw: { si: "හලාවත", ta: "சிலாபம்" },
  wennappuwa: { si: "වෙන්නප්පුව", ta: "வென்னப்புவ" },
  marawila: { si: "මාරවිල", ta: "மாரவில" },
  anuradhapura: { si: "අනුරාධපුරය", ta: "அனுராதபுரம்" },
  kekirawa: { si: "කැකිරාව", ta: "கெக்கிராவை" },
  polonnaruwa: { si: "පොළොන්නරුව", ta: "பொலன்னறுவை" },
  kaduruwela: { si: "කදුරුවෙල", ta: "கதுருவெல" },
  badulla: { si: "බදුල්ල", ta: "பதுளை" },
  bandarawela: { si: "බණ්ඩාරවෙල", ta: "பண்டாரவளை" },
  haputale: { si: "හපුතලේ", ta: "ஹப்புத்தளை" },
  welimada: { si: "වැලිමඩ", ta: "வெலிமடை" },
  mahiyanganaya: { si: "මහියංගණය", ta: "மஹியங்கனை" },
  taldena: { si: "තල්දෙන", ta: "தல்தென" },
  monaragala: { si: "මොණරාගල", ta: "மொனராகலை" },
  wellawaya: { si: "වැල්ලවාය", ta: "வெல்லவாய" },
  ratnapura: { si: "රත්නපුර", ta: "இரத்தினபுரி" },
  balangoda: { si: "බලංගොඩ", ta: "பலாங்கொடை" },
  embilipitiya: { si: "ඇඹිලිපිටිය", ta: "எம்பிலிப்பிட்டிய" },
  kegalle: { si: "කෑගල්ල", ta: "கேகாலை" },
  mawanella: { si: "මාවනැල්ල", ta: "மாவனல்லை" },
  warakapola: { si: "වරකාපොළ", ta: "வரக்காபொல" },
};
function transliterateToSinhala(word: string): string {
  const consonants: Array<[string, string]> = [
    ["mb", "ඹ"],
    ["nd", "ඬ"],
    ["ng", "ඟ"],
    ["th", "ත"],
    ["dh", "ද"],
    ["sh", "ශ"],
    ["ch", "ච"],
    ["kh", "ඛ"],
    ["gh", "ඝ"],
    ["ph", "ඵ"],
    ["bh", "භ"],
    ["k", "ක"],
    ["g", "ග"],
    ["j", "ජ"],
    ["t", "ට"],
    ["d", "ඩ"],
    ["n", "න"],
    ["p", "ප"],
    ["b", "බ"],
    ["m", "ම"],
    ["y", "ය"],
    ["r", "ර"],
    ["l", "ල"],
    ["v", "ව"],
    ["w", "ව"],
    ["s", "ස"],
    ["h", "හ"],
    ["f", "ෆ"],
  ];
  const vowels: Array<[string, string, string]> = [
    ["aa", "ආ", "ා"],
    ["ae", "ඈ", "ෑ"],
    ["ee", "ඊ", "ී"],
    ["ii", "ඊ", "ී"],
    ["oo", "ඕ", "ෝ"],
    ["uu", "ඌ", "ූ"],
    ["ai", "ඓ", "ෛ"],
    ["au", "ඖ", "ෞ"],
    ["a", "අ", ""],
    ["e", "එ", "ෙ"],
    ["i", "ඉ", "ි"],
    ["o", "ඔ", "ො"],
    ["u", "උ", "ු"],
  ];

  const s = word.toLowerCase();
  let out = "";
  let i = 0;

  while (i < s.length) {
    if (!/[a-z]/.test(s[i])) {
      out += s[i];
      i++;
      continue;
    }
    const cMatch = consonants.find(([k]) => s.startsWith(k, i));
    if (cMatch) {
      const [cKey, cChar] = cMatch;
      i += cKey.length;
      const vMatch = vowels.find(([vk]) => s.startsWith(vk, i));
      if (vMatch) {
        out += cChar + vMatch[2];
        i += vMatch[0].length;
      } else {
        out += cChar + "්";
      }
    } else {
      const vMatch = vowels.find(([vk]) => s.startsWith(vk, i));
      if (vMatch) {
        out += vMatch[1];
        i += vMatch[0].length;
      } else {
        i++;
      }
    }
  }
  return out;
}

function transliterateToTamil(word: string): string {
  const consonants: Array<[string, string]> = [
    ["ng", "ங"],
    ["nj", "ஞ"],
    ["th", "த"],
    ["dh", "த"],
    ["sh", "ஷ"],
    ["ch", "ச"],
    ["k", "க"],
    ["g", "க"],
    ["j", "ஜ"],
    ["t", "ட"],
    ["d", "ட"],
    ["n", "ன"],
    ["p", "ப"],
    ["b", "ப"],
    ["m", "ம"],
    ["y", "ய"],
    ["r", "ர"],
    ["l", "ல"],
    ["v", "வ"],
    ["w", "வ"],
    ["s", "ஸ"],
    ["h", "ஹ"],
  ];
  const vowels: Array<[string, string, string]> = [
    ["aa", "ஆ", "ா"],
    ["ee", "ஈ", "ீ"],
    ["ii", "ஈ", "ீ"],
    ["oo", "ஓ", "ோ"],
    ["uu", "ஊ", "ூ"],
    ["ai", "ஐ", "ை"],
    ["au", "ஔ", "ௌ"],
    ["a", "அ", ""],
    ["e", "எ", "ெ"],
    ["i", "இ", "ி"],
    ["o", "ஒ", "ொ"],
    ["u", "உ", "ு"],
  ];

  const s = word.toLowerCase();
  let out = "";
  let i = 0;

  while (i < s.length) {
    if (!/[a-z]/.test(s[i])) {
      out += s[i];
      i++;
      continue;
    }
    const cMatch = consonants.find(([k]) => s.startsWith(k, i));
    if (cMatch) {
      const [cKey, cChar] = cMatch;
      i += cKey.length;
      const vMatch = vowels.find(([vk]) => s.startsWith(vk, i));
      if (vMatch) {
        out += cChar + vMatch[2];
        i += vMatch[0].length;
      } else {
        out += cChar + "்";
      }
    } else {
      const vMatch = vowels.find(([vk]) => s.startsWith(vk, i));
      if (vMatch) {
        out += vMatch[1];
        i += vMatch[0].length;
      } else {
        i++;
      }
    }
  }
  return out;
}

function localizeTownName(enTown: string, lang: Language): string {
  if (lang === "en") return enTown;
  const clean = enTown.replace(/\s+/g, " ").trim();
  const exact = EXACT_TOWN_NAMES[clean.toLowerCase()];
  if (exact) return exact[lang];

  return clean
    .split(" ")
    .map((part) => {
      const hit = EXACT_TOWN_NAMES[part.toLowerCase()];
      if (hit) return hit[lang];
      return lang === "si"
        ? transliterateToSinhala(part)
        : transliterateToTamil(part);
    })
    .join(" ");
}

function getEditDistance(a: string, b: string): number {
  const m = a.length;
  const n = b.length;
  const dp: number[][] = Array.from({ length: m + 1 }, () => Array(n + 1).fill(0));
  for (let i = 0; i <= m; i++) dp[i][0] = i;
  for (let j = 0; j <= n; j++) dp[0][j] = j;
  for (let i = 1; i <= m; i++) {
    for (let j = 1; j <= n; j++) {
      if (a[i - 1] === b[j - 1]) {
        dp[i][j] = dp[i - 1][j - 1];
      } else {
        dp[i][j] = 1 + Math.min(dp[i - 1][j], dp[i][j - 1], dp[i - 1][j - 1]);
      }
    }
  }
  return dp[m][n];
}

export function CitizenToolsView({ language }: CitizenToolsViewProps) {
  // 1. Vehicle Transfer
  const [vehicleType, setVehicleType] = useState<
    "car" | "bike" | "threewheeler" | "commercial"
  >("car");
  const [daysSinceSale, setDaysSinceSale] = useState<string>("7");

  // 2. Stamp Duty
  const [propertyValue, setPropertyValue] = useState<string>("5000000");

  // 3. Postal Code Lookup + Auto Near Me + Closest Match
  const [postalQuery, setPostalQuery] = useState("");
  const [nearLocation, setNearLocation] = useState<string>("");
  const [nearDistrict, setNearDistrict] = useState<string>("");
  const [detectingLoc, setDetectingLoc] = useState(false);

  async function detectNearMePostal(silent = false) {
    if (typeof navigator === "undefined" || !("geolocation" in navigator)) {
      return;
    }
    if (!silent) setDetectingLoc(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        try {
          const { latitude, longitude } = pos.coords;
          const u = new URL("https://openstreetmap.org");
          u.searchParams.set("format", "json");
          u.searchParams.set("lat", String(latitude));
          u.searchParams.set("lon", String(longitude));

          const res = await fetch(u.toString(), {
            headers: { "Accept-Language": "en" },
          });
          if (res.ok) {
            const data = await res.json();
            const addr = data?.address || {};
            const town =
              addr.town || addr.city || addr.village || addr.suburb || "";
            const dist = (addr.state_district || addr.county || "")
              .replace(/District/i, "")
              .trim();
            if (town) setNearLocation(town);
            if (dist) setNearDistrict(dist);
            if (!silent && dist) setPostalQuery(dist);
          }
        } catch {}
        setDetectingLoc(false);
      },
      () => {
        setDetectingLoc(false);
      },
      { timeout: 6000 }
    );
  }

  useEffect(() => {
    void detectNearMePostal(true);
  }, []);

  // 4. Personal Document Expiry Tracker
  const [trackedDocs, setTrackedDocs] = useState<TrackedDoc[]>([]);
  const [docType, setDocType] = useState<TrackedDoc["type"]>("Revenue License");
  const [docLabel, setDocLabel] = useState("");
  const [docExpiry, setDocExpiry] = useState("");

  // 5. Auto-Synced Holidays & Dynamic Fee Rates
  const [holidays, setHolidays] = useState(UPCOMING_SL_HOLIDAYS);
  const [holidaysAutoSynced, setHolidaysAutoSynced] = useState(false);

  const [feeRates, setFeeRates] = useState({
    lastUpdated: new Date().toISOString().slice(0, 10),
    effectiveYear: new Date().getFullYear(),
    vehicleTransfer: {
      bike: 1600,
      threewheeler: 2200,
      car: 3600,
      commercial: 5500,
      graceDays: 14,
      monthlyLatePenalty: 1000,
      maxLatePenalty: 10000,
    },
    stampDuty: {
      firstSlabLimit: 100000,
      firstSlabRate: 0.03,
      balanceRate: 0.04,
    },
  });

  useEffect(() => {
    fetch("/api/holidays")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          d: {
            holidays?: typeof UPCOMING_SL_HOLIDAYS;
            autoSynced?: boolean;
          } | null
        ) => {
          if (d?.holidays && d.holidays.length > 0) {
            setHolidays(d.holidays);
            setHolidaysAutoSynced(Boolean(d.autoSynced));
          }
        }
      )
      .catch(() => {});

    fetch("/api/fee-rates")
      .then((r) => (r.ok ? r.json() : null))
      .then((d) => {
        if (d?.vehicleTransfer && d?.stampDuty) {
          setFeeRates(d);
        }
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(EXPIRY_STORAGE_KEY);
      if (saved) setTrackedDocs(JSON.parse(saved));
    } catch {}
  }, []);

  function saveDocsList(next: TrackedDoc[]) {
    setTrackedDocs(next);
    try {
      window.localStorage.setItem(EXPIRY_STORAGE_KEY, JSON.stringify(next));
    } catch {}
  }

  function handleAddExpiryDoc(e: React.FormEvent) {
    e.preventDefault();
    if (!docExpiry) return;
    const item: TrackedDoc = {
      id: `exp-${Date.now()}`,
      type: docType,
      label: docLabel.trim() || docType,
      expiryDate: docExpiry,
    };
    saveDocsList([item, ...trackedDocs]);
    setDocLabel("");
    setDocExpiry("");
  }

  // Live SL Office Hours Check (Mon-Fri 08:30 - 16:15 Sri Lanka Time)
  const officeStatus = (() => {
    const now = new Date();
    const slTimeStr = now.toLocaleString("en-US", { timeZone: "Asia/Colombo" });
    const slDate = new Date(slTimeStr);
    const day = slDate.getDay();
    const mins = slDate.getHours() * 60 + slDate.getMinutes();
    const isWeekday = day >= 1 && day <= 5;
    const isWorkingHours = mins >= 8 * 60 + 30 && mins <= 16 * 60 + 15;
    return {
      isOpen: isWeekday && isWorkingHours,
      timeFormatted: slDate.toLocaleTimeString([], {
        hour: "2-digit",
        minute: "2-digit",
      }),
      dayName: slDate.toLocaleDateString("en-US", { weekday: "long" }),
    };
  })();

  const vehicleCalc = (() => {
    const vt = feeRates.vehicleTransfer;
    const base = vt[vehicleType];
    const days = Math.max(0, parseInt(daysSinceSale || "0", 10) || 0);
    const latePenalty =
      days > vt.graceDays
        ? Math.min(
            vt.maxLatePenalty,
            Math.ceil((days - vt.graceDays) / 30) * vt.monthlyLatePenalty
          )
        : 0;
    return {
      base,
      latePenalty,
      total: base + latePenalty,
      isLate: days > vt.graceDays,
      graceDays: vt.graceDays,
    };
  })();

  const stampDutyCalc = (() => {
    const sd = feeRates.stampDuty;
    const val = Math.max(0, parseFloat(propertyValue || "0") || 0);
    if (val <= 0) return { duty: 0, firstTier: 0, secondTier: 0 };
    const firstPart = Math.min(val, sd.firstSlabLimit);
    const restPart = Math.max(0, val - sd.firstSlabLimit);
    const firstTier = firstPart * sd.firstSlabRate;
    const secondTier = restPart * sd.balanceRate;
    return { duty: firstTier + secondTier, firstTier, secondTier };
  })();

  // Postal Code Search with Typo-Tolerant Closest Match
  const postalSearchState = (() => {
    const q = postalQuery.trim().toLowerCase().replace(/\s+/g, " ");
    const nearT = nearLocation.trim().toLowerCase();
    const nearD = nearDistrict
      .replace(/district/gi, "")
      .trim()
      .toLowerCase();

    const seen = new Set<string>();
    const unique = SL_POSTAL_DIRECTORY.filter((p) => {
      const lettersOnly = p.town.toLowerCase().replace(/[^a-z0-9]/g, "");
      const key = `${p.code.trim()}-${lettersOnly}`;
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    });

    const detectedEntry = nearT
      ? unique.find((p) => p.town.toLowerCase().includes(nearT))
      : undefined;
    const nearZonePrefix = detectedEntry ? detectedEntry.code.slice(0, 2) : "";
    const effectiveDistrict = (detectedEntry?.district || nearD || "")
      .replace(/district/gi, "")
      .trim()
      .toLowerCase();

    if (!q) {
      const sorted =
        nearT || effectiveDistrict || nearZonePrefix
          ? [...unique].sort((a, b) => {
              const score = (item: typeof a) => {
                const t = item.town.toLowerCase();
                const d = item.district.toLowerCase();
                if (nearT && t.includes(nearT)) return 0;
                if (nearZonePrefix && item.code.startsWith(nearZonePrefix)) return 1;
                if (effectiveDistrict && d.includes(effectiveDistrict)) return 2;
                return 3;
              };
              return score(a) - score(b);
            })
          : unique;

      return { items: sorted.slice(0, 60), isClosestMatch: false, suggestedTown: "" };
    }

    // 1. Direct Match across EN, SI, TA, District, and Code
    const direct = unique.filter(
      (p) =>
        p.town.toLowerCase().includes(q) ||
        localizeTownName(p.town, "si").toLowerCase().includes(q) ||
        localizeTownName(p.town, "ta").toLowerCase().includes(q) ||
        p.district.toLowerCase().includes(q) ||
        localizeDistrict(p.district, "si").toLowerCase().includes(q) ||
        localizeDistrict(p.district, "ta").toLowerCase().includes(q) ||
        p.code.includes(q)
    );

    if (direct.length > 0) {
      return { items: direct.slice(0, 60), isClosestMatch: false, suggestedTown: "" };
    }

    // 2. Closest Match Fallback (Typo Edit Distance + Prefix Match)
    const digitsOnly = q.replace(/\D/g, "");
    const scored = unique
      .map((p) => {
        const townEn = p.town.toLowerCase();
        const townSi = localizeTownName(p.town, "si").toLowerCase();
        const townTa = localizeTownName(p.town, "ta").toLowerCase();
        const distEn = p.district.toLowerCase();
        let score = 0;

        if (digitsOnly.length >= 2 && p.code.startsWith(digitsOnly.slice(0, 3))) {
          score += 100;
        } else if (digitsOnly.length >= 2 && p.code.startsWith(digitsOnly.slice(0, 2))) {
          score += 70;
        }

        const townDist = getEditDistance(q, townEn);
        const maxAllowedTypos = Math.max(2, Math.floor(townEn.length * 0.4));
        if (townDist <= maxAllowedTypos) {
          score += 90 - townDist * 15;
        }

        if (
          q.length >= 2 &&
          (townEn.startsWith(q.slice(0, 3)) ||
            townSi.startsWith(q.slice(0, 3)) ||
            townTa.startsWith(q.slice(0, 3)))
        ) {
          score += 50;
        } else if (
          q.length >= 2 &&
          (townEn.startsWith(q.slice(0, 2)) ||
            townSi.startsWith(q.slice(0, 2)) ||
            townTa.startsWith(q.slice(0, 2)) ||
            distEn.startsWith(q.slice(0, 2)))
        ) {
          score += 30;
        }

        if (score > 0 && effectiveDistrict && distEn.includes(effectiveDistrict)) {
          score += 10;
        }

        return { item: p, score };
      })
      .filter((x) => x.score > 0)
      .sort((a, b) => b.score - a.score);

    if (scored.length > 0) {
      return {
        items: scored.slice(0, 30).map((x) => x.item),
        isClosestMatch: true,
        suggestedTown: localizeTownName(scored[0].item.town, language),
      };
    }

    const nearbyFallback = effectiveDistrict
      ? unique.filter((p) => p.district.toLowerCase().includes(effectiveDistrict))
      : unique;

    return {
      items: nearbyFallback.slice(0, 20),
      isClosestMatch: true,
      suggestedTown: nearbyFallback[0] ? localizeTownName(nearbyFallback[0].town, language) : "",
    };
  })();
  return (
    <div className="space-y-6 animate-fade-up">
      {/* Header Banner + Live Office Hours Status */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-civic-maroon/10 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-400">
              <Calculator className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
                {language === "si"
                  ? "පුරවැසි සේවා මෙවලම් (Citizen Tools)"
                  : language === "ta"
                    ? "குடிமக்கள் சேவைக் கருவிகள்"
                    : "Smart Citizen Utilities & Calculators"}
              </h2>
              <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
                {language === "si"
                  ? "ලේඛන කල් ඉකුත් වීම් • තැපැල් කේත • හදිසි ඇමතුම් • රජයේ නිවාඩු සහ ගාස්තු ගණක"
                  : language === "ta"
                    ? "ஆவண காலாவதி • அஞ்சல் குறியீடுகள் • அவசர எண்கள் • விடுமுறை & கட்டணக் கணிப்பான்கள்"
                    : "Expiry Tracker • Postal Codes • Emergency Hotlines • Holidays & Fee Calculators"}
              </p>
            </div>
          </div>

          {/* Live Office Status Pill */}
          <div className="rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2 text-xs dark:border-slate-800 dark:bg-slate-900/90">
            <div className="flex items-center gap-2 font-bold text-slate-900 dark:text-slate-100">
              <span
                className={`h-2.5 w-2.5 rounded-full ${
                  officeStatus.isOpen
                    ? "bg-emerald-500 animate-pulse"
                    : "bg-amber-500"
                }`}
              />
              <span>
                {officeStatus.isOpen
                  ? language === "si"
                    ? "රජයේ කාර්යාල දැන් විවෘතයි"
                    : language === "ta"
                      ? "அரச அலுவலகங்கள் இப்போது திறந்துள்ளன"
                      : "Gov Offices Open Now"
                  : language === "si"
                    ? "රජයේ කාර්යාල දැන් වසා ඇත"
                    : language === "ta"
                      ? "அரச அலுவலகங்கள் இப்போது மூடப்பட்டுள்ளன"
                      : "Offices Closed Now"}
              </span>
            </div>
            <p className="mt-0.5 text-[11px] text-slate-500 dark:text-slate-400">
              {officeStatus.timeFormatted} •{" "}
              {language === "si"
                ? "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)"
                : language === "ta"
                  ? "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)"
                  : `${officeStatus.dayName} (8:30 AM – 4:15 PM)`}
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {/* TOOL 1: Personal Document Expiry Tracker */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-[#8D153A] dark:bg-rose-950/60 dark:text-rose-300">
              <BellRing className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {language === "si"
                  ? "ලේඛන කල් ඉකුත් වීමේ සිහිකැඳවීම (Expiry Tracker)"
                  : language === "ta"
                    ? "ஆவண காலாவதி நினைவூட்டல்"
                    : "Personal Document Expiry Tracker"}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {language === "si"
                  ? "Passport, රියදුරු බලපත්‍ර සහ ආදායම් බලපත්‍ර කල් ඉකුත් වන දිනයන් ඔබේ උපාංගයේම සුරකින්න"
                  : language === "ta"
                    ? "கடவுச்சீட்டு, சாரதி அனுமதிப்பத்திரம் மற்றும் வருமான அனுமதிப்பத்திர திகதிகளைச் சேமிக்கவும்"
                    : "Save Passport, Driving License & Revenue License expiry dates privately on your device"}
              </p>
            </div>
          </div>

          <form
            onSubmit={handleAddExpiryDoc}
            className="grid grid-cols-1 gap-2 sm:grid-cols-12"
          >
            <select
              value={docType}
              onChange={(e) => setDocType(e.target.value as TrackedDoc["type"])}
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-bold text-slate-800 sm:col-span-4 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            >
              <option value="Revenue License">
                {language === "si"
                  ? "ආදායම් බලපත්‍රය"
                  : language === "ta"
                    ? "வருமான அனுமதிப்பத்திரம்"
                    : "Revenue License"}
              </option>
              <option value="Driving License">
                {language === "si"
                  ? "රියදුරු බලපත්‍රය"
                  : language === "ta"
                    ? "சாரதி அனுமதிப்பத்திரம்"
                    : "Driving License"}
              </option>
              <option value="Passport">
                {language === "si"
                  ? "විදේශ ගමන් බලපත්‍රය"
                  : language === "ta"
                    ? "கடவுச்சீட்டு"
                    : "Passport"}
              </option>
              <option value="Other">
                {language === "si"
                  ? "වෙනත් ලේඛනයක්"
                  : language === "ta"
                    ? "வேறு ஆவணம்"
                    : "Other Document"}
              </option>
            </select>
            <input
              type="text"
              value={docLabel}
              onChange={(e) => setDocLabel(e.target.value)}
              placeholder={
                language === "si"
                  ? "සටහන (උදා: වාහන අංකය)"
                  : language === "ta"
                    ? "குறிப்பு (எ.கா. வாகன இலக்கம்)"
                    : "Note (e.g. Car WP-CAB-1234)"
              }
              className="rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-xs text-slate-900 placeholder:text-slate-400 sm:col-span-4 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500"
            />
            <div className="flex gap-1.5 sm:col-span-4">
              <input
                type="date"
                required
                value={docExpiry}
                onChange={(e) => setDocExpiry(e.target.value)}
                className="min-w-0 flex-1 rounded-xl border border-slate-200 bg-slate-50 px-2.5 py-2 text-xs font-semibold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
              <button
                type="submit"
                className="inline-flex shrink-0 items-center justify-center rounded-xl bg-[#8D153A] px-3 py-2 text-xs font-bold text-white hover:opacity-95"
              >
                <Plus className="h-4 w-4" />
              </button>
            </div>
          </form>

          {trackedDocs.length === 0 ? (
            <p className="rounded-2xl bg-slate-50 p-3.5 text-center text-xs text-slate-500 dark:bg-slate-800/60 dark:text-slate-400">
              {language === "si"
                ? "තවම කල් ඉකුත් වීමේ දිනයන් සුරැකී නැත. ඉහතින් ඔබේ බලපත්‍ර දිනය එක් කරන්න!"
                : language === "ta"
                  ? "இதுவரை காலாவதி திகதிகள் சேமிக்கப்படவில்லை. மேலே உங்கள் ஆவண திகதியைச் சேர்க்கவும்!"
                  : "No expiry dates saved yet. Add your Revenue License or Passport date above!"}
            </p>
          ) : (
            <div className="space-y-2 max-h-48 overflow-y-auto">
              {trackedDocs.map((item) => {
                const daysLeft = Math.ceil(
                  (new Date(item.expiryDate).getTime() - Date.now()) /
                    (1000 * 60 * 60 * 24)
                );
                const isExpired = daysLeft < 0;
                const isSoon = daysLeft >= 0 && daysLeft <= 30;
                const typeLabel =
                  item.type === "Revenue License"
                    ? language === "si"
                      ? "ආදායම් බලපත්‍රය"
                      : language === "ta"
                        ? "வருமான அனுமதிப்பத்திரம்"
                        : "Revenue License"
                    : item.type === "Driving License"
                      ? language === "si"
                        ? "රියදුරු බලපත්‍රය"
                        : language === "ta"
                          ? "சாரதி அனுமதிப்பத்திரம்"
                          : "Driving License"
                      : item.type === "Passport"
                        ? language === "si"
                          ? "විදේශ ගමන් බලපත්‍රය"
                          : language === "ta"
                            ? "கடவுச்சீட்டு"
                            : "Passport"
                        : language === "si"
                          ? "වෙනත් ලේඛනයක්"
                          : item.type;

                return (
                  <div
                    key={item.id}
                    className={`flex items-center justify-between gap-2 rounded-2xl border p-3 text-xs ${
                      isExpired
                        ? "border-rose-300 bg-rose-50 dark:border-rose-800/60 dark:bg-rose-950/35"
                        : isSoon
                          ? "border-amber-300 bg-amber-50 dark:border-amber-800/60 dark:bg-amber-950/35"
                          : "border-slate-200 bg-slate-50/70 dark:border-slate-700 dark:bg-slate-800/60"
                    }`}
                  >
                    <div>
                      <p className="font-bold text-slate-900 dark:text-slate-100">
                        {typeLabel} —{" "}
                        <span className="font-medium">{item.label}</span>
                      </p>
                      <p className="text-[11px] text-slate-600 dark:text-slate-400">
                        {language === "si"
                          ? "කල් ඉකුත් වන දිනය:"
                          : language === "ta"
                            ? "காலாவதி திகதி:"
                            : "Expires:"}{" "}
                        <strong>{item.expiryDate}</strong>
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-1 text-[10px] font-extrabold ${
                          isExpired
                            ? "bg-rose-600 text-white"
                            : isSoon
                              ? "bg-amber-500 text-slate-950"
                              : "bg-emerald-100 text-emerald-800 dark:bg-emerald-950/70 dark:text-emerald-300"
                        }`}
                      >
                        {isExpired
                          ? language === "si"
                            ? `දින ${Math.abs(daysLeft)}කට පෙර කල් ඉකුත් විය`
                            : `${Math.abs(daysLeft)}d ago`
                          : language === "si"
                            ? `තව දින ${daysLeft}යි`
                            : language === "ta"
                              ? `${daysLeft} நாட்கள் உள்ளன`
                              : `${daysLeft} days left`}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          saveDocsList(
                            trackedDocs.filter((d) => d.id !== item.id)
                          )
                        }
                        className="rounded-lg p-1 text-slate-400 hover:bg-rose-100 hover:text-rose-700 dark:hover:bg-rose-950/60 dark:hover:text-rose-300"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>

        {/* TOOL 2: Sri Lanka Postal Code & District Lookup (Closest Match) */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-indigo-50 text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                <Mail className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  {language === "si"
                    ? "ශ්‍රී ලංකා තැපැල් කේත සෙවුම (Postal Codes)"
                    : language === "ta"
                      ? "இலங்கை அஞ்சல் குறியீடுகள் (Postal Codes)"
                      : "Sri Lanka Postal Code & District Lookup"}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {language === "si"
                    ? "අකුරු වැරදුනත් ළඟම නගරයේ තැපැල් කේතය ස්වයංක්‍රීයව පෙන්වයි"
                    : language === "ta"
                      ? "எழுத்துப் பிழை இருந்தாலும் மிக அருகிலுள்ள நகரத்தின் குறியீட்டைக் காட்டும்"
                      : "Typo-tolerant search — shows closest matching town if misspelled"}
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => void detectNearMePostal(false)}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-xl border border-indigo-200 bg-indigo-50 px-2.5 py-1.5 text-[11px] font-extrabold text-indigo-800 hover:bg-indigo-100 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200"
            >
              <LocateFixed className="h-3.5 w-3.5" />
              <span>
                {detectingLoc
                  ? "..."
                  : language === "si"
                    ? "මා අසල"
                    : language === "ta"
                      ? "எனக்கு அருகில்"
                      : "Near Me"}
              </span>
            </button>
          </div>

          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={postalQuery}
              onChange={(e) => setPostalQuery(e.target.value)}
              placeholder={
                language === "si"
                  ? "නගරය, දිස්ත්‍රික්කය හෝ තැපැල් කේතය (උදා: කුලියාපිටිය / 60200)..."
                  : language === "ta"
                    ? "நகரம், மாவட்டம் அல்லது குறியீடு (எ.கா. கொழும்பு)..."
                    : "Search town, district, or postal code (e.g. Kuliyapitiya)..."
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:border-indigo-500 focus:bg-white focus:outline-hidden dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:bg-slate-800"
            />
          </div>

          {postalSearchState.isClosestMatch && postalQuery.trim() && (
            <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2 text-xs text-amber-900 dark:border-amber-700/60 dark:bg-amber-950/40 dark:text-amber-200">
              {language === "si"
                ? `"${postalQuery}" සඳහා සෘජු ගැලපීමක් නැත — ඊට වඩාත්ම ළඟින් ගැලපෙන ප්‍රදේශ (${postalSearchState.suggestedTown}) පහත පෙන්වයි:`
                : language === "ta"
                  ? `"${postalQuery}" க்கு நேரடி பொருத்தம் இல்லை — மிக அருகிலுள்ள நகரங்கள் (${postalSearchState.suggestedTown}) கீழே காட்டப்பட்டுள்ளன:`
                  : `No exact match for "${postalQuery}" — showing closest matching towns (${postalSearchState.suggestedTown}):`}
            </div>
          )}

          <div className="max-h-48 overflow-y-auto rounded-2xl border border-slate-200 divide-y divide-slate-100 dark:border-slate-700 dark:divide-slate-800">
            {postalSearchState.items.map((p, idx) => (
              <div
                key={`${p.code}-${idx}`}
                className="flex items-center justify-between px-3.5 py-2.5 text-xs hover:bg-slate-50 dark:hover:bg-slate-800/60"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    {localizeTownName(p.town, language)}
                    {language !== "en" && (
                      <span className="ml-1.5 text-[11px] font-medium text-slate-500 dark:text-slate-400">
                        ({p.town})
                      </span>
                    )}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {localizeDistrict(p.district, language)}
                    {p.province
                      ? ` • ${localizeProvince(p.province, language)}`
                      : ""}
                  </p>
                </div>
                <span className="rounded-xl bg-indigo-50 border border-indigo-200 px-3 py-1 font-mono text-xs font-extrabold text-indigo-900 dark:border-indigo-800/60 dark:bg-indigo-950/60 dark:text-indigo-200">
                  {p.code}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* TOOL 3: Emergency & Government Hotlines Directory */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 items-center justify-center rounded-2xl bg-rose-50 text-rose-600 dark:bg-rose-950/60 dark:text-rose-300">
              <Siren className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {language === "si"
                  ? "හදිසි ඇමතුම් සහ රජයේ කෙටි අංක (Hotlines)"
                  : language === "ta"
                    ? "அவசர மற்றும் அரசாங்க தொலைபேசி எண்கள்"
                    : "Emergency & Government Hotlines"}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {language === "si"
                  ? "ඕනෑම අංකයක් මත click කර සෘජුවම ඇමතුමක් ලබා ගන්න"
                  : language === "ta"
                    ? "உடனடியாக அழைக்க எந்த எண்ணையும் தட்டவும்"
                    : "Tap any number to dial immediately from your phone"}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2 max-h-60 overflow-y-auto pr-1">
            {SL_EMERGENCY_HOTLINES.map((item) => (
              <a
                key={item.code}
                href={`tel:${item.code}`}
                className={`flex items-center justify-between gap-2 rounded-2xl border p-3 transition hover:shadow-xs ${
                  item.urgent
                    ? "border-rose-200 bg-rose-50/60 hover:bg-rose-50 dark:border-rose-900/50 dark:bg-rose-950/25"
                    : "border-slate-200 bg-slate-50/70 hover:bg-slate-100/70 dark:border-slate-800 dark:bg-slate-800/50"
                }`}
              >
                <div className="min-w-0">
                  <p className="truncate text-xs font-extrabold text-slate-900 dark:text-slate-100">
                    {item.title[language]}
                  </p>
                  <p className="truncate text-[10px] text-slate-500 dark:text-slate-400">
                    {item.desc[language]}
                  </p>
                </div>
                <span
                  className={`inline-flex shrink-0 items-center gap-1 rounded-xl px-2.5 py-1.5 font-mono text-xs font-extrabold ${
                    item.urgent
                      ? "bg-rose-600 text-white"
                      : "bg-slate-900 text-white dark:bg-amber-400 dark:text-slate-950"
                  }`}
                >
                  <PhoneCall className="h-3 w-3" />
                  {item.code}
                </span>
              </a>
            ))}
          </div>
        </section>

        {/* TOOL 4: SL Poya & Public Holidays */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
          <div className="flex items-start justify-between gap-2">
            <div className="flex items-center gap-2.5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600 dark:bg-amber-950/60 dark:text-amber-300">
                <CalendarDays className="h-5 w-5" />
              </div>
              <div>
                <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                  {language === "si"
                    ? "රජයේ සහ පෝය නිවාඩු දින (SL Holidays)"
                    : language === "ta"
                      ? "அரச மற்றும் பௌர்ணமி விடுமுறை நாட்கள்"
                      : "SL Government & Poya Holidays"}
                </h3>
                <p className="text-[11px] text-slate-500 dark:text-slate-400">
                  {language === "si"
                    ? "රජයේ කාර්යාලයකට යාමට පෙර ඉදිරි නිවාඩු දින පරීක්ෂා කරන්න"
                    : language === "ta"
                      ? "அரச அலுவலகங்களுக்குச் செல்லும் முன் வரவிருக்கும் விடுமுறை நாட்களைச் சரிபார்க்கவும்"
                      : "Auto-updated public & bank holiday schedule"}
                </p>
              </div>
            </div>
            {holidaysAutoSynced && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[10px] font-bold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/60 dark:text-emerald-300">
                <CheckCircle2 className="h-3 w-3" />
                {language === "si"
                  ? "යාවත්කාලීනයි"
                  : language === "ta"
                    ? "புதுப்பிக்கப்பட்டது"
                    : "Auto-Synced"}
              </span>
            )}
          </div>

          <div className="space-y-2 max-h-60 overflow-y-auto">
            {holidays.map((h) => (
              <div
                key={h.date}
                className="flex items-center justify-between gap-2 rounded-2xl border border-slate-100 bg-slate-50/80 px-3.5 py-2.5 text-xs dark:border-slate-800 dark:bg-slate-800/60"
              >
                <div>
                  <p className="font-bold text-slate-900 dark:text-slate-100">
                    {localizeHolidayName(h.name, language)}
                  </p>
                  <p className="text-[11px] text-slate-500 dark:text-slate-400">
                    {localizeHolidayType(h.type, language)}
                  </p>
                </div>
                <span className="shrink-0 rounded-xl bg-amber-100 px-2.5 py-1 font-bold text-amber-900 dark:bg-amber-950/60 dark:text-amber-300">
                  {h.date}
                </span>
              </div>
            ))}
          </div>
        </section>

        {/* TOOL 5: Vehicle Ownership Transfer Fee Estimator */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-[#EB7400] dark:bg-amber-950/60 dark:text-amber-300">
              <Car className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {language === "si"
                  ? "වාහන පැවරීමේ ගාස්තු ගණකය (DMT)"
                  : language === "ta"
                    ? "வாகன உரிமை மாற்ற கட்டணக் கணிப்பான்"
                    : "DMT Vehicle Ownership Transfer Estimator"}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {language === "si"
                  ? `${feeRates.effectiveYear} ගාස්තු • යාවත්කාලීන කළේ: ${feeRates.lastUpdated}`
                  : language === "ta"
                    ? `${feeRates.effectiveYear} கட்டணங்கள் • புதுப்பிக்கப்பட்டது: ${feeRates.lastUpdated}`
                    : `${feeRates.effectiveYear} Rates • Auto-Updated: ${feeRates.lastUpdated}`}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {language === "si"
                  ? "වාහන වර්ගය"
                  : language === "ta"
                    ? "வாகன வகை"
                    : "Vehicle Category"}
              </label>
              <select
                value={vehicleType}
                onChange={(e) =>
                  setVehicleType(e.target.value as typeof vehicleType)
                }
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              >
                <option value="bike">
                  {language === "si"
                    ? "යතුරුපැදි (Motorcycle)"
                    : language === "ta"
                      ? "மோட்டார் சைக்கிள்"
                      : "Motorcycle / Scooter"}
                </option>
                <option value="threewheeler">
                  {language === "si"
                    ? "ත්‍රිරෝද රථ (Three-Wheeler)"
                    : language === "ta"
                      ? "முச்சக்கர வண்டி"
                      : "Three-Wheeler"}
                </option>
                <option value="car">
                  {language === "si"
                    ? "මෝටර් රථ / වෑන් / SUV"
                    : language === "ta"
                      ? "கார் / வேன் / SUV"
                      : "Motor Car / Van / SUV"}
                </option>
                <option value="commercial">
                  {language === "si"
                    ? "ලොරි / බස් රථ (Commercial)"
                    : language === "ta"
                      ? "லொறி / பேருந்து"
                      : "Lorry / Bus / Commercial"}
                </option>
              </select>
            </div>
            <div>
              <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
                {language === "si"
                  ? "විකිණීමෙන් පසු දින ගණන"
                  : language === "ta"
                    ? "விற்ற பின் கடந்த நாட்கள்"
                    : "Days Since Sale"}
              </label>
              <input
                type="number"
                min={0}
                value={daysSinceSale}
                onChange={(e) => setDaysSinceSale(e.target.value)}
                className="mt-1 w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2.5 text-xs font-bold text-slate-800 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
              />
            </div>
          </div>

          <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-3.5 space-y-1.5 text-xs dark:border-amber-800/50 dark:bg-amber-950/30">
            <div className="flex justify-between text-slate-700 dark:text-slate-300">
              <span>
                {language === "si"
                  ? "සාමාන්‍ය පැවරීමේ ගාස්තුව:"
                  : language === "ta"
                    ? "சாதாரண மாற்றக் கட்டணம்:"
                    : "Standard Transfer Fee:"}
              </span>
              <strong>LKR {vehicleCalc.base.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between text-slate-700 dark:text-slate-300">
              <span>
                {language === "si"
                  ? `ප්‍රමාද දඩය (දින ${vehicleCalc.graceDays}කට පසු):`
                  : language === "ta"
                    ? `தாமத அபராதம் (${vehicleCalc.graceDays} நாட்களுக்குப் பின்):`
                    : `Late Penalty (after ${vehicleCalc.graceDays} days):`}
              </span>
              <strong
                className={
                  vehicleCalc.latePenalty > 0
                    ? "text-rose-600 dark:text-rose-400"
                    : ""
                }
              >
                LKR {vehicleCalc.latePenalty.toLocaleString()}
              </strong>
            </div>
            <div className="flex justify-between border-t border-amber-200 pt-1.5 text-sm font-extrabold text-slate-900 dark:border-amber-800/50 dark:text-amber-200">
              <span>
                {language === "si"
                  ? "ඇස්තමේන්තුගත මුළු ගාස්තුව:"
                  : language === "ta"
                    ? "மதிப்பிடப்பட்ட மொத்த கட்டணம்:"
                    : "Estimated Total:"}
              </span>
              <span>LKR {vehicleCalc.total.toLocaleString()}</span>
            </div>
          </div>
        </section>

        {/* TOOL 6: Land & Property Stamp Duty Calculator */}
        <section className="rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] space-y-4 transition-all duration-200 hover:border-[#8D153A]/30 dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40">
          <div className="flex items-center gap-2.5">
            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-2xl bg-emerald-50 text-[#00534E] dark:bg-emerald-950/60 dark:text-emerald-300">
              <FileSpreadsheet className="h-5 w-5" />
            </div>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900 dark:text-slate-100">
                {language === "si"
                  ? "ඉඩම් / ඔප්පු මුද්දර ගාස්තු ගණකය"
                  : language === "ta"
                    ? "காணி / உறுதி முத்திரைக் கட்டணக் கணிப்பான்"
                    : "Land & Property Transfer Stamp Duty"}
              </h3>
              <p className="text-[11px] text-slate-500 dark:text-slate-400">
                {language === "si"
                  ? `${feeRates.effectiveYear} නීතිය (මුල් රු.${feeRates.stampDuty.firstSlabLimit.toLocaleString()}ට ${Math.round(feeRates.stampDuty.firstSlabRate * 100)}%, ඉතිරියට ${Math.round(feeRates.stampDuty.balanceRate * 100)}%)`
                  : language === "ta"
                    ? `${feeRates.effectiveYear} விகிதம் (முதல் ரூ.${feeRates.stampDuty.firstSlabLimit.toLocaleString()}க்கு ${Math.round(feeRates.stampDuty.firstSlabRate * 100)}%, மீதிக்கு ${Math.round(feeRates.stampDuty.balanceRate * 100)}%)`
                    : `${feeRates.effectiveYear} Rate (${Math.round(feeRates.stampDuty.firstSlabRate * 100)}% on first LKR ${feeRates.stampDuty.firstSlabLimit.toLocaleString()} + ${Math.round(feeRates.stampDuty.balanceRate * 100)}% balance)`}
              </p>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-bold text-slate-600 dark:text-slate-300">
              {language === "si"
                ? "දේපළ වටිනාකම (රුපියල් - LKR)"
                : language === "ta"
                  ? "சொத்து மதிப்பு (ரூபாய் - LKR)"
                  : "Property / Deed Value (LKR)"}
            </label>
            <input
              type="number"
              min={0}
              step={50000}
              value={propertyValue}
              onChange={(e) => setPropertyValue(e.target.value)}
              className="mt-1 w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-2.5 text-sm font-extrabold text-slate-900 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
            />
          </div>

          <div className="rounded-2xl border border-teal-200 bg-teal-50/70 p-3.5 space-y-1 text-xs dark:border-teal-800/50 dark:bg-teal-950/30">
            <div className="flex justify-between text-slate-700 dark:text-slate-300">
              <span>
                {language === "si"
                  ? `මුල් රු. ${feeRates.stampDuty.firstSlabLimit.toLocaleString()} සඳහා (${Math.round(feeRates.stampDuty.firstSlabRate * 100)}%):`
                  : language === "ta"
                    ? `முதல் ரூ. ${feeRates.stampDuty.firstSlabLimit.toLocaleString()}க்கு (${Math.round(feeRates.stampDuty.firstSlabRate * 100)}%):`
                    : `First LKR ${feeRates.stampDuty.firstSlabLimit.toLocaleString()} (${Math.round(feeRates.stampDuty.firstSlabRate * 100)}%):`}
              </span>
              <strong>LKR {stampDutyCalc.firstTier.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between text-slate-700 dark:text-slate-300">
              <span>
                {language === "si"
                  ? `ඉතිරි වටිනාකම සඳහා (${Math.round(feeRates.stampDuty.balanceRate * 100)}%):`
                  : language === "ta"
                    ? `மீதித் தொகைக்கு (${Math.round(feeRates.stampDuty.balanceRate * 100)}%):`
                    : `Remaining Balance (${Math.round(feeRates.stampDuty.balanceRate * 100)}%):`}
              </span>
              <strong>LKR {stampDutyCalc.secondTier.toLocaleString()}</strong>
            </div>
            <div className="flex justify-between border-t border-teal-200 pt-1.5 text-sm font-extrabold text-[#00534E] dark:border-teal-800/50 dark:text-teal-300">
              <span>
                {language === "si"
                  ? "ගෙවිය යුතු මුළු මුද්දර ගාස්තුව:"
                  : language === "ta"
                    ? "செலுத்த வேண்டிய மொத்த முத்திரைக் கட்டணம்:"
                    : "Total Stamp Duty Payable:"}
              </span>
              <span>LKR {stampDutyCalc.duty.toLocaleString()}</span>
            </div>
          </div>
        </section>
      </div>

      {/* Citizen Glossary Card */}
      <CitizenGlossaryCard language={language} />
    </div>
  );
}
