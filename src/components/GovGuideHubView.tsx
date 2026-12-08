"use client";

import { useState } from "react";
import {
  BookOpen,
  Building2,
  ChevronDown,
  HelpCircle,
  Loader2,
  MapPin,
  Megaphone,
  PhoneCall,
  Search,
  Send,
  Sparkles,
} from "lucide-react";
import type { Language } from "@/lib/types";

interface GovGuideHubViewProps {
  language: Language;
}

const GOV_GLOSSARY = [
  {
    term: {
      en: "Grama Niladhari (GN) Certificate",
      si: "ග්‍රාම නිලධාරී පදිංචි සහ චරිත සහතිකය",
      ta: "கிராம அலுவலர் சான்றிதழ் (GN)",
    },
    meaning: {
      en: "An official residence and character verification letter issued by your local Grama Niladhari officer and countersigned by the Divisional Secretary (DS).",
      si: "ඔබ පදිංචි වසමේ ග්‍රාම නිලධාරීතුමා විසින් නිකුත් කර ප්‍රාදේශීය ලේකම්වරයා විසින් අනුඅත්සන් කරන නිල පදිංචි හා චරිත සහතිකයයි.",
      ta: "உங்கள் பகுதி கிராம அலுவலரால் வழங்கப்பட்டு பிரதேச செயலாளரால் மேலொப்பமிடப்படும் வதிவிட மற்றும் நன்னடத்தைச் சான்றிதழ்.",
    },
  },
  {
    term: {
      en: "Affidavit (Diyurum Prakashaya)",
      si: "දිවුරුම් ප්‍රකාශය (Affidavit)",
      ta: "சத்தியக்கடதாசி (Affidavit)",
    },
    meaning: {
      en: "A written statement of facts sworn before a Justice of the Peace (JP) or Commissioner for Oaths, often required when correcting name differences or lost documents.",
      si: "සාමදාන විනිශ්චයකාරවරයෙකු (JP) හෝ දිවුරුම් කොමසාරිස්වරයෙකු ඉදිරියේ අත්සන් කරන නීතිමය ප්‍රකාශයකි. නම් වෙනස්කම් හෝ නැතිවූ ලේඛන සඳහා මෙය භාවිතා වේ.",
      ta: "சமாதான நீதவான் (JP) முன்னிலையில் கையொப்பமிடப்படும் சட்டபூர்வ உறுதிமொழிப் பத்திரம்.",
    },
  },
  {
    term: {
      en: "Certified True Copy",
      si: "සහතික කළ සත්‍ය පිටපත (Certified Copy)",
      ta: "உறுதிப்படுத்தப்பட்ட உண்மைப் பிரதி",
    },
    meaning: {
      en: "A photocopy of an original document stamped and signed by a Justice of the Peace (JP), Attorney-at-Law, or Staff-Grade Government Officer confirming it matches the original.",
      si: "මුල් ලේඛනය පරීක්ෂා කර එය සත්‍ය පිටපතක් බවට සාමදාන විනිශ්චයකාරවරයෙකු (JP), නීතිඥවරයෙකු හෝ මාණ්ඩලික රාජ්‍ය නිලධාරියෙකු විසින් නිල මුද්‍රාව තබා අත්සන් කළ ඡායා පිටපතකි.",
      ta: "மூல ஆவணத்துடன் ஒப்பிட்டு சமாதான நீதவான் அல்லது அரச அதிகாரியால் முத்திரையிடப்பட்டு கையொப்பமிடப்பட்ட நகல்.",
    },
  },
  {
    term: {
      en: "Land Title Extract (Paththiru)",
      si: "පත්තිරු / හිමිකම් සාරාංශය (Extract)",
      ta: "காணி உரிமைச் சுருக்கம் (Paththiru)",
    },
    meaning: {
      en: "An official ownership history summary of a land parcel obtained from the Land Registry (Idam Karyalaya), usually required for loans and deed transfers.",
      si: "ඉඩම් ලියාපදිංචි කිරීමේ කාර්යාලයෙන් ලබාගන්නා ඉඩමක හිමිකාරිත්ව ඉතිහාසය දැක්වෙන නිල සාරාංශයයි. බැංකු ණය සහ ඔප්පු පැවරීම් සඳහා මෙය අත්‍යවශ්‍ය වේ.",
      ta: "காணிப் பதிவகத்திலிருந்து பெறப்படும் காணியின் உரிமை வரலாற்றுச் சுருக்கம்.",
    },
  },
  {
    term: {
      en: "TIN (Taxpayer Identification Number)",
      si: "බදු ගෙවන්නන් හඳුනාගැනීමේ අංකය (TIN)",
      ta: "வரி செலுத்துவோர் அடையாள இலக்கம் (TIN)",
    },
    meaning: {
      en: "A unique 9-digit number issued by the Inland Revenue Department (IRD) required for tax filing, opening business bank accounts, and vehicle/property registrations.",
      si: "දේශීය ආදායම් දෙපාර්තමේන්තුව විසින් නිකුත් කරන ඉලක්කම් 9ක අංකයකි. ව්‍යාපාර ගිණුම් ආරම්භ කිරීමට, වාහන සහ ඉඩම් ලියාපදිංචියට මෙය අවශ්‍ය වේ.",
      ta: "உள்நாட்டு இறைவரித் திணைக்களத்தால் வழங்கப்படும் 9 இலக்க வரி அடையாள எண்.",
    },
  },
  {
    term: {
      en: "Divisional Secretariat (DS Office / Pradeshiya Lekam)",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය (DS Office)",
      ta: "பிரதேச செயலகம் (DS Office)",
    },
    meaning: {
      en: "The main local government administrative office handling NIC applications, birth/marriage/death certificates, business registrations, and vehicle revenue licenses.",
      si: "ජාතික හැඳුනුම්පත්, උප්පැන්න/විවාහ/මරණ සහතික, ව්‍යාපාර ලියාපදිංචිය සහ ආදායම් බලපත්‍ර නිකුත් කරන ප්‍රධාන ප්‍රාදේශීය රාජ්‍ය කාර්යාලයයි.",
      ta: "தேசிய அடையாள அட்டை, பிறப்பு/திருமணச் சான்றிதழ்கள் மற்றும் வருமான அனுமதிப்பத்திரங்களை வழங்கும் பிரதேச அலுவலகம்.",
    },
  },
  {
    term: {
      en: "Stamp Duty (Muddara Gasthu)",
      si: "මුද්දර ගාස්තු (Stamp Duty)",
      ta: "முத்திரைத் தீர்வை (Stamp Duty)",
    },
    meaning: {
      en: "A government tax paid on legal documents such as land deeds, lease agreements, and affidavits, payable at banks or post offices.",
      si: "ඉඩම් ඔප්පු, බදු ගිවිසුම් සහ දිවුරුම් ප්‍රකාශ වැනි නීතිමය ලේඛන සඳහා බැංකු හෝ තැපැල් කාර්යාල හරහා රජයට ගෙවන බදු මුදලකි.",
      ta: "காணி உறுதிகள் மற்றும் சட்ட ஆவணங்களுக்கு வங்கிகள் அல்லது தபால் நிலையங்கள் மூலம் செலுத்தப்படும் அரச வரி.",
    },
  },
  {
    term: {
      en: "Apostille / Consular Attestation",
      si: "කොන්සියුලර් සහතික කිරීම (Document Attestation)",
      ta: "தூதரக ஆவண உறுதிப்படுத்தல்",
    },
    meaning: {
      en: "Authentication of Sri Lankan educational, birth, or marriage certificates by the Ministry of Foreign Affairs for use in foreign countries.",
      si: "විදේශ රටක රැකියා හෝ අධ්‍යාපන කටයුතු සඳහා ශ්‍රී ලංකාවේ උප්පැන්න, විවාහ හෝ අධ්‍යාපන සහතික විදේශ කටයුතු අමාත්‍යාංශය මගින් නිල වශයෙන් සත්‍යාපනය කිරීමයි.",
      ta: "வெளிநாட்டு தேவைகளுக்காக இலங்கை சான்றிதழ்களை வெளிவிவகார அமைச்சால் உறுதிப்படுத்தும் செயல்முறை.",
    },
  },
];

const CITIZEN_FAQS = [
  {
    q: {
      en: "What should I do if I lost my National Identity Card (NIC)?",
      si: "ජාතික හැඳුනුම්පත (NIC) නැති වුණොත් මොකද කරන්නේ?",
      ta: "தேசிய அடையாள அட்டை (NIC) தொலைந்து போனால் என்ன செய்வது?",
    },
    a: {
      en: "First, file a complaint at your nearest Police Station and obtain a certified copy of the Police Report. Then visit your Grama Niladhari with your Birth Certificate and 3 studio ICAO photos to complete Form DRP/1/7/8 and submit it to your Divisional Secretariat.",
      si: "පළමුව ළඟම ඇති පොලිස් ස්ථානයට පැමිණිල්ලක් ඉදිරිපත් කර පොලිස් වාර්තාවේ සහතික කළ පිටපතක් ලබාගන්න. ඉන්පසු උප්පැන්න සහතිකය සහ ICAO ඡායාරූප 3ක් සමඟ ග්‍රාම නිලධාරීතුමා හමුවී අයදුම්පත පුරවා ප්‍රාදේශීය ලේකම් කාර්යාලයට භාර දෙන්න.",
      ta: "முதலில் அருகிலுள்ள பொலிஸ் நிலையத்தில் முறைப்பாடு செய்து பொலிஸ் அறிக்கையின் பிரதியைப் பெறுங்கள். பின்னர் பிறப்புச் சான்றிதழ் மற்றும் ICAO புகைப்படங்களுடன் கிராம அலுவலரைச் சந்தித்து விண்ணப்பிக்கவும்.",
    },
  },
  {
    q: {
      en: "What time should I arrive for One-Day Passport or NIC services?",
      si: "එක්දින සේවාවෙන් (One-Day) Passport හෝ NIC ගන්න උදේ කීයටද යන්න ඕනේ?",
      ta: "ஒரு நாள் சேவையில் கடவுச்சீட்டு அல்லது NIC பெற காலை எத்தனை மணிக்குச் செல்ல வேண்டும்?",
    },
    a: {
      en: "Government counters open at 8:30 AM, but for One-Day services at Battaramulla (Suhrudapaya / Sethsiripaya), arrive between 6:30 AM and 7:30 AM—or book an online appointment slot in advance via the official portal to skip the main queue.",
      si: "කාර්යාල කවුළු පෙ.ව. 8:30ට විවෘත වුවද, බත්තරමුල්ල ප්‍රධාන කාර්යාලයේ එක්දින සේවාව සඳහා පෙ.ව. 6:30 – 7:30 අතර පැමිණීම වඩාත් සුදුසුය. නිල වෙබ් අඩවියෙන් කලින් දිනයක් (Appointment) වෙන් කරගත්තොත් පෝලිමේ නොසිට ඉක්මනින් කටයුතු කරගත හැක.",
      ta: "அலுவலகங்கள் காலை 8:30 மணிக்குத் திறக்கும். ஆனால் ஒரு நாள் சேவைக்கு காலை 6:30 – 7:30 மணிக்குள் செல்வது சிறந்தது. இணையத்தில் முன்பதிவு செய்தால் வரிசையைத் தவிர்க்கலாம்.",
    },
  },
  {
    q: {
      en: "How can I get an old Birth Certificate copy quickly?",
      si: "පරණ උප්පැන්න සහතිකයක අලුත් පිටපතක් ඉක්මනින් ගන්නේ කොහොමද?",
      ta: "பழைய பிறப்புச் சான்றிதழின் புதிய பிரதியை விரைவாகப் பெறுவது எப்படி?",
    },
    a: {
      en: "You can visit ANY Divisional Secretariat (DS Office) in Sri Lanka—you no longer need to travel to your birth district. Provide your Birth Certificate number, date of birth, and pay LKR 100 per copy.",
      si: "දැන් ඔබ උපන් දිස්ත්‍රික්කයටම යාමට අවශ්‍ය නැත. ශ්‍රී ලංකාවේ ඕනෑම ප්‍රාදේශීය ලේකම් කාර්යාලයකට ගොස් උප්පැන්න අංකය සහ උපන් දිනය ලබා දී රු. 100ක ගාස්තුවක් ගෙවා එවෙලේම පිටපතක් ලබාගත හැක.",
      ta: "இலங்கையின் எந்தவொரு பிரதேச செயலகத்திற்கும் சென்று பிறப்பு இலக்கம் மற்றும் பிறந்த திகதியை வழங்கி ரூ. 100 கட்டணத்தில் உடனடியாகப் பிரதியைப் பெற்றுக்கொள்ளலாம்.",
    },
  },
  {
    q: {
      en: "What happens if I delay transferring vehicle ownership after buying?",
      si: "වාහනයක් මිලදී ගෙන දින 14 ඇතුළත පැවරීම (Transfer) නොකළොත් මොකද වෙන්නේ?",
      ta: "வாகனம் வாங்கிய 14 நாட்களுக்குள் பெயர் மாற்றம் செய்யாவிட்டால் என்ன நடக்கும்?",
    },
    a: {
      en: "Under DMT regulations, you must submit MTA 6 & MTA 8 transfer forms within 14 days of purchase. After 14 days, a late penalty is charged per month of delay. Use our 'Tools' tab calculator to check the exact penalty.",
      si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තු නීති අනුව මිලදී ගෙන දින 14ක් ඇතුළත MTA 6 සහ MTA 8 පෝරම භාර දිය යුතුය. දින 14 ඉක්මවූ පසු මාසික ප්‍රමාද දඩයක් අය කෙරේ. අපගේ 'මෙවලම් (Tools)' ටැබ් එකෙන් ගාස්තුව ගණනය කර බලන්න.",
      ta: "வாங்கிய 14 நாட்களுக்குள் MTA 6 மற்றும் MTA 8 படிவங்களைச் சமர்ப்பிக்க வேண்டும். தாமதமானால் மாதாந்த தாமதக் கட்டணம் அறவிடப்படும்.",
    },
  },
  {
    q: {
      en: "Who can certify photocopies for Sri Lankan government applications?",
      si: "රජයේ අයදුම්පත් සඳහා ඡායා පිටපත් සත්‍ය පිටපත් ලෙස සහතික කළ හැක්කේ කාටද?",
      ta: "அரச விண்ணப்பங்களுக்கான நகல்களை யார் சான்றுப்படுத்த முடியும்?",
    },
    a: {
      en: "A Justice of the Peace (JP), Attorney-at-Law, Notary Public, Grama Niladhari (for local documents), School Principal, or a Staff-Grade Government Officer.",
      si: "සාමදාන විනිශ්චයකාරවරයෙකු (JP), නීතිඥවරයෙකු, ප්‍රසිද්ධ නොතාරිස්වරයෙකු, පාසල් විදුහල්පතිවරයෙකු හෝ මාණ්ඩලික රාජ්‍ය නිලධාරියෙකුට ඡායා පිටපත් සහතික කළ හැක.",
      ta: "சமாதான நீதவான் (JP), சட்டத்தரணி, பாடசாலை அதிபர் அல்லது பதவிநிலை அரச அதிகாரியால் சான்றுப்படுத்த முடியும்.",
    },
  },
  {
    q: {
      en: "Is GovGuide SL an official Sri Lankan government website?",
      si: "GovGuide SL යනු රජයේ නිල වෙබ් අඩවියක්ද?",
      ta: "GovGuide SL என்பது இலங்கையின் அதிகாரப்பூர்வ அரச இணையதளமா?",
    },
    a: {
      en: "No. GovGuide SL is a free, independent citizen guide designed to organize verified procedures, document checklists, and official .gov.lk links in Sinhala, Tamil, and English. Always submit final applications through official .gov.lk portals or government counters.",
      si: "නැත. GovGuide SL යනු පුරවැසියන්ට පහසුවෙන් රාජ්‍ය සේවා තොරතුරු, ලේඛන ලැයිස්තු සහ නිල .gov.lk සබැඳි සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවන්ගෙන් ලබා දෙන ස්වාධීන මාර්ගෝපදේශක වේදිකාවකි.",
      ta: "இல்லை. இது குடிமக்களுக்கு அரச சேவைத் தகவல்கள் மற்றும் அதிகாரப்பூர்வ .gov.lk இணைப்புகளை எளிதாக வழங்கும் ஒரு சுயாதீன வழிகாட்டி தளமாகும்.",
    },
  },
];

const DS_OFFICES_DIRECTORY = [
  { district: "Kurunegala", office: "Kuliyapitiya West Divisional Secretariat", phone: "037-2281235", address: "Kuliyapitiya" },
  { district: "Kurunegala", office: "Kuliyapitiya East Divisional Secretariat", phone: "037-2281410", address: "Assedduma, Kuliyapitiya" },
  { district: "Kurunegala", office: "Kurunegala District Secretariat (Kachcheri)", phone: "037-2222235", address: "Kurunegala" },
  { district: "Kurunegala", office: "Wariyapola Divisional Secretariat", phone: "037-2267235", address: "Wariyapola" },
  { district: "Kurunegala", office: "Narammala Divisional Secretariat", phone: "037-2249235", address: "Narammala" },
  { district: "Colombo", office: "Colombo District Secretariat (Kachcheri)", phone: "011-2369135", address: "Dam Street, Colombo 12" },
  { district: "Colombo", office: "Thimbirigasyaya Divisional Secretariat", phone: "011-2582818", address: "Narahenpita, Colombo 05" },
  { district: "Colombo", office: "Kaduwela Divisional Secretariat", phone: "011-2571235", address: "Battaramulla" },
  { district: "Colombo", office: "Maharagama Divisional Secretariat", phone: "011-2850235", address: "Maharagama" },
  { district: "Gampaha", office: "Gampaha District Secretariat (Kachcheri)", phone: "033-2222235", address: "Gampaha" },
  { district: "Gampaha", office: "Negombo Divisional Secretariat", phone: "031-2222235", address: "Negombo" },
  { district: "Kalutara", office: "Kalutara District Secretariat", phone: "034-2222235", address: "Kalutara" },
  { district: "Kandy", office: "Kandy District Secretariat (Kachcheri)", phone: "081-2222235", address: "Kandy" },
  { district: "Kandy", office: "Kandy Four Gravets & Gangawata Korale DS", phone: "081-2223435", address: "Kandy" },
  { district: "Matale", office: "Matale District Secretariat", phone: "066-2222235", address: "Matale" },
  { district: "Nuwara Eliya", office: "Nuwara Eliya District Secretariat", phone: "052-2222235", address: "Nuwara Eliya" },
  { district: "Galle", office: "Galle District Secretariat (Kachcheri)", phone: "091-2234235", address: "Galle Fort" },
  { district: "Matara", office: "Matara District Secretariat", phone: "041-2222235", address: "Matara" },
  { district: "Hambantota", office: "Hambantota District Secretariat", phone: "047-2220235", address: "Hambantota" },
  { district: "Jaffna", office: "Jaffna District Secretariat (Kachcheri)", phone: "021-2222235", address: "Kandy Road, Jaffna" },
  { district: "Vavuniya", office: "Vavuniya District Secretariat", phone: "024-2222235", address: "Vavuniya" },
  { district: "Batticaloa", office: "Batticaloa District Secretariat", phone: "065-2224235", address: "Batticaloa" },
  { district: "Ampara", office: "Ampara District Secretariat", phone: "063-2222235", address: "Ampara" },
  { district: "Trincomalee", office: "Trincomalee District Secretariat", phone: "026-2222235", address: "Trincomalee" },
  { district: "Puttalam", office: "Puttalam District Secretariat", phone: "032-2265235", address: "Puttalam" },
  { district: "Anuradhapura", office: "Anuradhapura District Secretariat", phone: "025-2222235", address: "Anuradhapura" },
  { district: "Polonnaruwa", office: "Polonnaruwa District Secretariat", phone: "027-2222235", address: "Polonnaruwa" },
  { district: "Badulla", office: "Badulla District Secretariat", phone: "055-2222235", address: "Badulla" },
  { district: "Monaragala", office: "Monaragala District Secretariat", phone: "055-2276235", address: "Monaragala" },
  { district: "Ratnapura", office: "Ratnapura District Secretariat", phone: "045-2222235", address: "Ratnapura" },
  { district: "Kegalle", office: "Kegalle District Secretariat", phone: "035-2222235", address: "Kegalle" },
];
export function GovGuideHubView({ language }: GovGuideHubViewProps) {
  const [section, setSection] = useState<"faq" | "glossary" | "offices">("faq");
  const [searchTerm, setSearchTerm] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedDistrict, setSelectedDistrict] = useState("All");

  const [aiAnswer, setAiAnswer] = useState<string | null>(null);
  const [aiLoading, setAiLoading] = useState(false);

  async function handleAskAiShortAnswer(question: string) {
    const q = question.trim();
    if (!q || aiLoading) return;
    setAiLoading(true);
    setAiAnswer(null);
    try {
      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: `Give a very short, direct 3-bullet answer for Sri Lanka regarding: ${q}`,
          language,
        }),
      });
      if (res.ok) {
        const data = (await res.json()) as {
          reply?: string;
          answer?: string;
          message?: string;
        };
        setAiAnswer(
          data.reply ||
            data.answer ||
            data.message ||
            "Please check the official .gov.lk portal or call 1919 for immediate assistance."
        );
      } else {
        setAiAnswer(
          language === "si"
            ? "කරුණාකර AI සහාය ටැබ් එකට ගොස් විමසන්න නැතිනම් 1919 අමතන්න."
            : "Unable to fetch instant answer right now. Please try the AI Guide tab or call 1919."
        );
      }
    } catch {
      setAiAnswer("Network error. Please check your connection and try again.");
    } finally {
      setAiLoading(false);
    }
  }

  const districts = [
    "All",
    ...Array.from(new Set(DS_OFFICES_DIRECTORY.map((o) => o.district))),
  ];

  const filteredGlossary = GOV_GLOSSARY.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.term.en.toLowerCase().includes(q) ||
      item.term.si.toLowerCase().includes(q) ||
      item.term.ta.toLowerCase().includes(q) ||
      item.meaning.en.toLowerCase().includes(q) ||
      item.meaning.si.toLowerCase().includes(q)
    );
  });

  const filteredFaqs = CITIZEN_FAQS.filter((item) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      item.q.en.toLowerCase().includes(q) ||
      item.q.si.toLowerCase().includes(q) ||
      item.q.ta.toLowerCase().includes(q) ||
      item.a.en.toLowerCase().includes(q) ||
      item.a.si.toLowerCase().includes(q)
    );
  });

  const filteredOffices = DS_OFFICES_DIRECTORY.filter((o) => {
    if (selectedDistrict !== "All" && o.district !== selectedDistrict) {
      return false;
    }
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      o.office.toLowerCase().includes(q) ||
      o.district.toLowerCase().includes(q) ||
      o.address.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5 pb-6 animate-fade-up">
      {/* Attractive Gradient Header */}
      <div className="rounded-3xl bg-gradient-to-br from-[#8D153A] via-[#6E102D] to-[#00534E] p-5 text-white shadow-lg sm:p-6">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl bg-white/15 text-[#FFBE29]">
            <BookOpen className="h-6 w-6" />
          </div>
          <div>
            <h2 className="text-lg font-extrabold sm:text-xl">
              {language === "si"
                ? "පුරවැසි මගපෙන්වීම සහ කාර්යාල නාමාවලිය"
                : language === "ta"
                  ? "குடிமக்கள் வழிகாட்டி & அலுவலக விபரங்கள்"
                  : "Citizen Knowledge Hub & Office Directory"}
            </h2>
            <p className="text-xs text-rose-100">
              {language === "si"
                ? "නිතර අසන ප්‍රශ්න • රජයේ වචන මාලාව • ප්‍රාදේශීය ලේකම් කාර්යාල"
                : language === "ta"
                  ? "அடிக்கடி கேட்கப்படும் கேள்விகள் • அரச சொற்களஞ்சியம் • பிரதேச செயலகங்கள்"
                  : "Citizen FAQs • Simple Gov Glossary • District & Divisional Secretariats"}
            </p>
          </div>
        </div>
      </div>

      {/* Live Citizen Notice Strip */}
      <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-gradient-to-r from-amber-50 to-orange-50/70 p-3.5 text-xs text-amber-950 shadow-2xs">
        <Megaphone className="mt-0.5 h-4 w-4 shrink-0 text-[#EB7400]" />
        <p className="leading-relaxed">
          <strong>
            {language === "si"
              ? "පුරවැසි දැනුම්දීම:"
              : language === "ta"
                ? "குடிமக்கள் அறிவிப்பு:"
                : "Citizen Advisory:"}
          </strong>{" "}
          {language === "si"
            ? "ඕනෑම රාජ්‍ය කාර්යාලයකට යාමට පෙර මුල් ලේඛන සමඟ සහතික කළ ඡායා පිටපත් 2 බැගින් සහ පෙ.ව. 8:30ට පෙර පැමිණීමෙන් පෝලිම් කාලය අවම කරගත හැක."
            : language === "ta"
              ? "அரச அலுவலகங்களுக்குச் செல்லும் முன் மூல ஆவணங்களுடன் 2 சான்றுப்படுத்தப்பட்ட நகல்களை எடுத்துச் செல்லவும்."
              : "Always carry original documents with 2 certified copies and arrive before 8:30 AM (or book an online appointment) to avoid long queues."}
        </p>
      </div>

      {/* Sub-Tabs & Search with Instant AI Short Answer */}
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="grid grid-cols-3 gap-1.5 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => setSection("faq")}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              section === "faq"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5" />
            <span>
              {language === "si"
                ? "නිතර අසන ප්‍රශ්න"
                : language === "ta"
                  ? "கேள்விகள்"
                  : "FAQs"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSection("glossary")}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              section === "glossary"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5" />
            <span>
              {language === "si"
                ? "වචන මාලාව"
                : language === "ta"
                  ? "சொற்களஞ்சியம்"
                  : "Glossary"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setSection("offices")}
            className={`flex items-center justify-center gap-1.5 rounded-xl py-2 text-xs font-extrabold transition ${
              section === "offices"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Building2 className="h-3.5 w-3.5" />
            <span>
              {language === "si"
                ? "කාර්යාල (DS)"
                : language === "ta"
                  ? "அலுவலகங்கள்"
                  : "DS Offices"}
            </span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleAskAiShortAnswer(searchTerm);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => {
                setSearchTerm(e.target.value);
                if (!e.target.value.trim()) setAiAnswer(null);
              }}
              placeholder={
                language === "si"
                  ? "ප්‍රශ්නයක් අසන්න හෝ සොයන්න (Enter ඔබන්න)..."
                  : language === "ta"
                    ? "கேள்வி கேளுங்கள் அல்லது தேடுங்கள்..."
                    : "Ask a question or search FAQs, terms, DS offices..."
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#8D153A] focus:bg-white focus:outline-none"
            />
          </div>

          {searchTerm.trim().length >= 3 && (
            <button
              type="submit"
              disabled={aiLoading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#EB7400] px-4 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-60"
            >
              {aiLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Send className="h-3.5 w-3.5" />
              )}
              <span>
                {language === "si"
                  ? "AI පිළිතුර"
                  : language === "ta"
                    ? "AI பதில்"
                    : "AI Answer"}
              </span>
            </button>
          )}
        </form>

        {/* Instant AI Short Answer Card */}
        {(aiLoading || aiAnswer) && (
          <div className="rounded-2xl border border-rose-200 bg-gradient-to-br from-rose-50/90 via-amber-50/50 to-white p-4 space-y-2 shadow-xs">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#8D153A]">
                <Sparkles className="h-3.5 w-3.5 text-[#EB7400]" />
                <span>
                  {language === "si"
                    ? "AI කෙටි පිළිතුර (GovGuide AI)"
                    : language === "ta"
                      ? "AI சுருக்கமான பதில்"
                      : "Instant AI Short Answer"}
                </span>
              </span>
              {aiAnswer && (
                <button
                  type="button"
                  onClick={() => setAiAnswer(null)}
                  className="text-[11px] font-bold text-slate-400 hover:text-slate-700"
                >
                  ✕
                </button>
              )}
            </div>

            {aiLoading ? (
              <p className="text-xs font-medium text-slate-600 animate-pulse">
                {language === "si"
                  ? "නිල .gov.lk තොරතුරු ඇසුරෙන් කෙටි පිළිතුර සකසමින්..."
                  : "Finding short official answer..."}
              </p>
            ) : (
              <div className="whitespace-pre-line text-xs leading-relaxed text-slate-800 sm:text-sm">
                {aiAnswer}
              </div>
            )}
          </div>
        )}
      </div>

      {/* SECTION 1: Citizen FAQs */}
      {section === "faq" && (
        <div className="space-y-2.5">
          {filteredFaqs.map((item, idx) => {
            const isOpen = openFaqIdx === idx;
            return (
              <div
                key={idx}
                className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xs"
              >
                <button
                  type="button"
                  onClick={() => setOpenFaqIdx(isOpen ? null : idx)}
                  className="flex w-full items-center justify-between gap-3 p-4 text-left transition hover:bg-slate-50"
                >
                  <span className="text-xs font-extrabold text-slate-900 sm:text-sm">
                    {item.q[language] || item.q.en}
                  </span>
                  <ChevronDown
                    className={`h-4 w-4 shrink-0 text-[#8D153A] transition-transform ${
                      isOpen ? "rotate-180" : ""
                    }`}
                  />
                </button>
                {isOpen && (
                  <div className="border-t border-slate-100 bg-slate-50/70 px-4 py-3.5 text-xs leading-relaxed text-slate-700 sm:text-sm">
                    {item.a[language] || item.a.en}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* SECTION 2: Simple Gov Glossary */}
      {section === "glossary" && (
        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          {filteredGlossary.map((g, idx) => (
            <div
              key={idx}
              className="rounded-3xl border border-slate-200 bg-white p-4 shadow-2xs space-y-1.5"
            >
              <span className="inline-block rounded-lg bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-extrabold text-[#00534E]">
                {language === "si"
                  ? "රාජ්‍ය පද මාලාව"
                  : language === "ta"
                    ? "அரச சொல்"
                    : "Official Term"}
              </span>
              <h3 className="text-sm font-extrabold text-slate-900">
                {g.term[language] || g.term.en}
              </h3>
              <p className="text-xs leading-relaxed text-slate-600">
                {g.meaning[language] || g.meaning.en}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* SECTION 3: District & Divisional Secretariat Directory */}
      {section === "offices" && (
        <div className="space-y-3">
          <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
            {districts.map((dist) => (
              <button
                key={dist}
                type="button"
                onClick={() => setSelectedDistrict(dist)}
                className={`shrink-0 rounded-full px-3 py-1 text-xs font-bold transition ${
                  selectedDistrict === dist
                    ? "bg-[#00534E] text-white shadow-2xs"
                    : "border border-slate-200 bg-white text-slate-600 hover:bg-slate-50"
                }`}
              >
                {dist}
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredOffices.map((off, idx) => {
              const mapsUrl = new URL("https://google.com");
              mapsUrl.pathname = "/maps/search/";
              mapsUrl.searchParams.set("api", "1");
              mapsUrl.searchParams.set(
                "query",
                `${off.office} ${off.address} Sri Lanka`
              );

              return (
                <div
                  key={idx}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-2xs space-y-3"
                >
                  <div>
                    <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-[#8D153A]">
                      {off.district} District
                    </span>
                    <h3 className="mt-1.5 text-sm font-extrabold text-slate-900">
                      {off.office}
                    </h3>
                    <p className="mt-0.5 text-xs text-slate-500">
                      {off.address}
                    </p>
                  </div>

                  <div className="flex items-center gap-2 pt-1">
                    <a
                      href={`tel:${off.phone}`}
                      className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-xl bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs font-bold text-emerald-900 hover:bg-emerald-100"
                    >
                      <PhoneCall className="h-3.5 w-3.5" />
                      <span>{off.phone}</span>
                    </a>
                    <a
                      href={mapsUrl.toString()}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center justify-center gap-1 rounded-xl bg-slate-900 px-3 py-2 text-xs font-bold text-white hover:bg-slate-800"
                    >
                      <MapPin className="h-3.5 w-3.5" />
                      <span>Map</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
