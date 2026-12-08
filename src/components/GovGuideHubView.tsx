"use client";

import { useEffect, useState } from "react";
import {
  BookOpen,
  Building2,
  CheckCircle2,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  HelpCircle,
  Loader2,
  MapPin,
  Megaphone,
  Newspaper,
  PhoneCall,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import type { Language } from "@/lib/types";

interface GovGuideHubViewProps {
  language: Language;
}

interface GlossaryItem {
  term: { en: string; si: string; ta: string };
  meaning: { en: string; si: string; ta: string };
  isAiAdded?: boolean;
}

interface FaqItem {
  q: { en: string; si: string; ta: string };
  a: { en: string; si: string; ta: string };
  isAiAdded?: boolean;
}

interface OfficeItem {
  district: string;
  office: string;
  phone: string;
  address: string;
  isAiAdded?: boolean;
}

interface GovNewsItem {
  id: string;
  title: { en: string; si: string; ta: string };
  summary: { en: string; si: string; ta: string };
  source: string;
  url: string;
  date: string;
  category: string;
}

const DEFAULT_GLOSSARY: GlossaryItem[] = [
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
      en: "Divisional Secretariat (DS Office)",
      si: "ප්‍රාදේශීය ලේකම් කාර්යාලය (DS Office)",
      ta: "பிரதேச செயலகம் (DS Office)",
    },
    meaning: {
      en: "The main local government administrative office handling NIC applications, birth/marriage/death certificates, business registrations, and vehicle revenue licenses.",
      si: "ජාතික හැඳුනුම්පත්, උප්පැන්න/විවාහ/මරණ සහතික, ව්‍යාපාර ලියාපදිංචිය සහ ආදායම් බලපත්‍ර නිකුත් කරන ප්‍රධාන ප්‍රාදේශීය රාජ්‍ය කාර්යාලයයි.",
      ta: "தேசிய அடையாள அட்டை, பிறப்பு/திருமணச் சான்றிதழ்கள் மற்றும் வருமான அனுமதிப்பத்திரங்களை வழங்கும் பிரதேச அலுவலகம்.",
    },
  },
];

const DEFAULT_FAQS: FaqItem[] = [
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
      en: "Government counters open at 8:30 AM, but for One-Day services at Battaramulla, arrive between 6:30 AM and 7:30 AM—or book an online appointment slot in advance via the official portal to skip the main queue.",
      si: "කාර්යාල කවුළු පෙ.ව. 8:30ට විවෘත වුවද, බත්තරමුල්ල ප්‍රධාන කාර්යාලයේ එක්දින සේවාව සඳහා පෙ.ව. 6:30 – 7:30 අතර පැමිණීම වඩාත් සුදුසුය. නිල වෙබ් අඩවියෙන් කලින් දිනයක් වෙන් කරගත්තොත් පෝලිමේ නොසිට ඉක්මනින් කටයුතු කරගත හැක.",
      ta: "அலுவலகங்கள் காலை 8:30 மணிக்குத் திறக்கும். ஆனால் ஒரு நாள் சேவைக்கு காலை 6:30 – 7:30 மணிக்குள் செல்வது சிறந்தது.",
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
      en: "How do I renew my Sri Lankan Driving License and get the NTMI medical?",
      si: "රියදුරු බලපත්‍රය (Driving License) අලුත් කරගන්නේ සහ NTMI වෛද්‍ය සහතිකය ගන්නේ කොහොමද?",
      ta: "சாரதி அனுமதிப்பத்திரத்தைப் புதுப்பிப்பது மற்றும் NTMI மருத்துவ சான்றிதழ் பெறுவது எப்படி?",
    },
    a: {
      en: "Book an appointment at the National Transport Medical Institute (NTMI) via echannelling or 225, obtain your medical fitness certificate, and visit DMT Werahera or a district DMT office with your old license and NIC.",
      si: "පළමුව NTMI ආයතනයෙන් (225 හෝ eChannelling හරහා) වෛද්‍ය පරීක්ෂණ වේලාවක් වෙන් කරගෙන වෛද්‍ය සහතිකය ලබාගන්න. ඉන්පසු පරණ රියදුරු බලපත්‍රය සහ NIC සමඟ වේරහැර හෝ දිස්ත්‍රික් DMT කාර්යාලයට ගොස් අලුත් කරගත හැක.",
      ta: "முதலில் NTMI நிறுவனத்தில் மருத்துவ சான்றிதழைப் பெற்று, பழைய சாரதி அனுமதிப்பத்திரம் மற்றும் NIC உடன் DMT அலுவலகத்திற்குச் செல்லவும்.",
    },
  },
  {
    q: {
      en: "How can I apply for a Sri Lanka Police Clearance Certificate?",
      si: "පොලිස් නිෂ්කාශන වාර්තාවක් (Police Clearance) ලබාගන්නේ කොහොමද?",
      ta: "பொலிஸ் நற்சான்றிதழ் (Police Clearance) விண்ணப்பிப்பது எப்படி?",
    },
    a: {
      en: "Apply online at police.lk by uploading your NIC, Birth Certificate, and Grama Niladhari certificate, and pay the prescribed fee online or at a People's Bank branch.",
      si: "police.lk නිල වෙබ් අඩවියට පිවිස ඔබේ NIC, උප්පැන්න සහතිකය සහ ග්‍රාම නිලධාරී සහතිකය upload කර මාර්ගගතව හෝ මහජන බැංකුව හරහා ගාස්තු ගෙවා අයදුම් කළ හැක.",
      ta: "police.lk இணையதளத்தில் NIC, பிறப்புச் சான்றிதழ் மற்றும் கிராம அலுவலர் சான்றிதழைப் பதிவேற்றி விண்ணப்பிக்கலாம்.",
    },
  },
  {
    q: {
      en: "What happens if I delay transferring vehicle ownership after buying?",
      si: "වාහනයක් මිලදී ගෙන දින 14 ඇතුළත පැවරීම (Transfer) නොකළොත් මොකද වෙන්නේ?",
      ta: "வாகனம் வாங்கிய 14 நாட்களுக்குள் பெயர் மாற்றம் செய்யாவிட்டால் என்ன நடக்கும்?",
    },
    a: {
      en: "Under DMT regulations, you must submit MTA 6 & MTA 8 transfer forms within 14 days of purchase. After 14 days, a late penalty is charged per month of delay.",
      si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තු නීති අනුව මිලදී ගෙන දින 14ක් ඇතුළත MTA 6 සහ MTA 8 පෝරම භාර දිය යුතුය. දින 14 ඉක්මවූ පසු මාසික ප්‍රමාද දඩයක් අය කෙරේ.",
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
      en: "What documents are needed for a Child's Sri Lankan Passport (under 16)?",
      si: "වයස අවුරුදු 16ට අඩු දරුවෙකුට Passport එකක් හදන්න අවශ්‍ය ලේඛන මොනවාද?",
      ta: "16 வயதுக்குட்பட்ட குழந்தைக்கு கடவுச்சீட்டு பெற தேவையான ஆவணங்கள் என்ன?",
    },
    a: {
      en: "Original Birth Certificate of the child, ICAO photo studio receipt, consent letter signed by both parents, and original NICs/Passports of both mother and father.",
      si: "දරුවාගේ මුල් උප්පැන්න සහතිකය, ICAO ඡායාරූප රිසිට්පත, දෙමව්පියන් දෙදෙනාම අත්සන් කළ කැමැත්ත ප්‍රකාශය, සහ මවගේ හා පියාගේ මුල් NIC / විදේශ ගමන් බලපත්‍ර අවශ්‍ය වේ.",
      ta: "குழந்தையின் மூல பிறப்புச் சான்றிதழ், ICAO புகைப்பட ரசீது, பெற்றோரின் சம்மதக் கடிதம் மற்றும் பெற்றோரின் NIC/கடவுச்சீட்டுகள் தேவை.",
    },
  },
  {
    q: {
      en: "How can I check my EPF balance or apply for an EPF refund?",
      si: "EPF ශේෂය පරීක්ෂා කරගන්නේ හෝ EPF මුදල් ලබාගන්නේ කොහොමද?",
      ta: "EPF மீதியைச் சரிபார்ப்பது அல்லது EPF பணத்தைப் பெறுவது எப்படி?",
    },
    a: {
      en: "Register via epf.lk for online balance checks, or visit the nearest Labour Department office with your NIC, B-Card, and bank passbook copy to submit Form K for retirement/marriage claims.",
      si: "epf.lk වෙබ් අඩවියේ ලියාපදිංචි වී ශේෂය බලාගත හැක. විශ්‍රාම හෝ විවාහ ප්‍රතිලාභ සඳහා ඔබේ NIC, B-කාඩ්පත සහ බැංකු පොතේ පිටපතක් සමඟ ළඟම කම්කරු කාර්යාලයට K පෝරමය භාර දෙන්න.",
      ta: "epf.lk மூலம் மீதியைச் சரிபார்க்கலாம். உரிமைகோரல்களுக்கு NIC, B-அட்டை மற்றும் வங்கிப் புத்தக நகலுடன் தொழிலாளர் திணைக்களத்திற்குச் செல்லவும்.",
    },
  },
  {
    q: {
      en: "Is GovGuide SL an official Sri Lankan government website?",
      si: "GovGuide SL යනු රජයේ නිල වෙබ් අඩවියක්ද?",
      ta: "GovGuide SL என்பது இலங்கையின் அதிகாரப்பூர்வ அரச இணையதளமா?",
    },
    a: {
      en: "No. GovGuide SL is a free, independent citizen guide designed to organize verified procedures, document checklists, and official .gov.lk links in Sinhala, Tamil, and English.",
      si: "නැත. GovGuide SL යනු පුරවැසියන්ට පහසුවෙන් රාජ්‍ය සේවා තොරතුරු, ලේඛන ලැයිස්තු සහ නිල .gov.lk සබැඳි සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවන්ගෙන් ලබා දෙන ස්වාධීන මාර්ගෝපදේශක වේදිකාවකි.",
      ta: "இல்லை. இது குடிமக்களுக்கு அரச சேவைத் தகவல்கள் மற்றும் அதிகாரப்பூர்வ .gov.lk இணைப்புகளை எளிதாக வழங்கும் ஒரு சுயாதீன வழிகாட்டி தளமாகும்.",
    },
  },
];

const DEFAULT_OFFICES: OfficeItem[] = [
  { district: "Badulla", office: "Meegahakivula Divisional Secretariat", phone: "055-2246235", address: "Meegahakivula, Badulla" },
  { district: "Badulla", office: "Badulla District Secretariat (Kachcheri)", phone: "055-2222235", address: "Badulla" },
  { district: "Kurunegala", office: "Kuliyapitiya West Divisional Secretariat", phone: "037-2281235", address: "Kuliyapitiya" },
  { district: "Kurunegala", office: "Kuliyapitiya East Divisional Secretariat", phone: "037-2281410", address: "Assedduma, Kuliyapitiya" },
  { district: "Kurunegala", office: "Kurunegala District Secretariat (Kachcheri)", phone: "037-2222235", address: "Kurunegala" },
  { district: "Colombo", office: "Colombo District Secretariat (Kachcheri)", phone: "011-2369135", address: "Dam Street, Colombo 12" },
  { district: "Colombo", office: "Kaduwela Divisional Secretariat", phone: "011-2571235", address: "Battaramulla" },
  { district: "Gampaha", office: "Gampaha District Secretariat (Kachcheri)", phone: "033-2222235", address: "Gampaha" },
  { district: "Kandy", office: "Kandy District Secretariat (Kachcheri)", phone: "081-2222235", address: "Kandy" },
  { district: "Galle", office: "Galle District Secretariat (Kachcheri)", phone: "091-2234235", address: "Galle Fort" },
  { district: "Jaffna", office: "Jaffna District Secretariat (Kachcheri)", phone: "021-2222235", address: "Kandy Road, Jaffna" },
];

const STORAGE_KEYS = {
  faqs: "govguide_ai_faqs_v2",
  glossary: "govguide_ai_glossary_v2",
  offices: "govguide_ai_offices_v2",
};
export function GovGuideHubView({ language }: GovGuideHubViewProps) {
  const [section, setSection] = useState<"faq" | "glossary" | "offices" | "news">(
    "faq"
  );
  const [searchTerm, setSearchTerm] = useState("");
  const [openFaqIdx, setOpenFaqIdx] = useState<number | null>(0);
  const [selectedDistrict, setSelectedDistrict] = useState("All");

  // Dynamic AI-Updated Lists (Auto-Synced with Server & LocalStorage)
  const [faqs, setFaqs] = useState<FaqItem[]>(DEFAULT_FAQS);
  const [glossary, setGlossary] = useState<GlossaryItem[]>(DEFAULT_GLOSSARY);
  const [offices, setOffices] = useState<OfficeItem[]>(DEFAULT_OFFICES);
  const [govNews, setGovNews] = useState<GovNewsItem[]>([]);
  const [newsLoading, setNewsLoading] = useState(false);

  const [agentLoading, setAgentLoading] = useState(false);
  const [agentNotice, setAgentNotice] = useState<string | null>(null);

  useEffect(() => {
    // 1. Load locally cached items immediately
    try {
      const sFaq = JSON.parse(
        window.localStorage.getItem(STORAGE_KEYS.faqs) || "[]"
      ) as FaqItem[];
      const sGloss = (
        JSON.parse(
          window.localStorage.getItem(STORAGE_KEYS.glossary) || "[]"
        ) as GlossaryItem[]
      ).filter(
        (item) =>
          !/lost|how to|what to do|renew|apply/i.test(item.term?.en || "")
      );
      const sOff = (
        JSON.parse(
          window.localStorage.getItem(STORAGE_KEYS.offices) || "[]"
        ) as OfficeItem[]
      ).filter((o) => !/meegahakivula/i.test(o.office));

      if (sFaq.length) setFaqs([...sFaq, ...DEFAULT_FAQS]);
      if (sGloss.length) setGlossary([...sGloss, ...DEFAULT_GLOSSARY]);
      if (sOff.length) setOffices([...sOff, ...DEFAULT_OFFICES]);
    } catch {}

    // 2. Sync with Server-Side Hub Store (/api/hub-agent) so all saved items persist across devices
    fetch("/api/hub-agent")
      .then((r) => (r.ok ? r.json() : null))
      .then(
        (
          serverData: {
            faqs?: FaqItem[];
            glossary?: GlossaryItem[];
            offices?: OfficeItem[];
          } | null
        ) => {
          if (!serverData) return;
          if (Array.isArray(serverData.faqs) && serverData.faqs.length > 0) {
            setFaqs([...serverData.faqs, ...DEFAULT_FAQS]);
          }
          if (
            Array.isArray(serverData.glossary) &&
            serverData.glossary.length > 0
          ) {
            setGlossary([...serverData.glossary, ...DEFAULT_GLOSSARY]);
          }
          if (
            Array.isArray(serverData.offices) &&
            serverData.offices.length > 0
          ) {
            const cleanServerOff = serverData.offices.filter(
              (o) => !/meegahakivula/i.test(o.office)
            );
            setOffices([...cleanServerOff, ...DEFAULT_OFFICES]);
          }
        }
      )
      .catch(() => {});

    // 3. Auto-fetch Latest Sri Lanka Government News
    setNewsLoading(true);
    fetch("/api/gov-news")
      .then((r) => (r.ok ? r.json() : null))
      .then((d: { news?: GovNewsItem[] } | null) => {
        if (d?.news) setGovNews(d.news);
      })
      .catch(() => {})
      .finally(() => setNewsLoading(false));
  }, []);

  async function handleRunAiAgent(rawQuery: string) {
    const q = rawQuery.trim();
    if (!q || q.length < 3 || agentLoading || section === "news") return;
    setAgentLoading(true);
    setAgentNotice(null);

    try {
      const res = await fetch("/api/hub-agent", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ mode: section, query: q, language }),
      });

      const payload = await res.json();
      if (!res.ok) {
        setAgentNotice(payload.error || "Unable to reach AI Agent right now.");
        setAgentLoading(false);
        return;
      }

      const d = payload.data;

      if (section === "faq" && d?.q && d?.a) {
        const newItem: FaqItem = { q: d.q, a: d.a, isAiAdded: true };
        setFaqs((prev) => [newItem, ...prev]);
        setOpenFaqIdx(0);
        setSearchTerm("");
        try {
          const prevSaved = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.faqs) || "[]"
          );
          window.localStorage.setItem(
            STORAGE_KEYS.faqs,
            JSON.stringify([newItem, ...prevSaved])
          );
        } catch {}
        setAgentNotice(
          language === "si"
            ? "✓ නව කෙටි පිළිතුර FAQs ලැයිස්තුවට ස්ථිරව සුරැකුණි!"
            : "✓ Short answer saved permanently to FAQs!"
        );
      } else if (section === "glossary") {
        if (
          d?.is_valid_term === false ||
          !d?.term ||
          !d?.meaning ||
          /lost|how to|what to do|renew|apply/i.test(d.term?.en || "")
        ) {
          setAgentNotice(
            language === "si"
              ? "⚠️ මෙය රාජ්‍ය වචනයක් (Term) නොවේ — ප්‍රශ්න සඳහා 'FAQs' ටැබ් එක භාවිතා කරන්න."
              : "⚠️ Only official government terms/acronyms can be added to Glossary. Use the 'FAQs' tab for questions!"
          );
        } else {
          const newTerm: GlossaryItem = {
            term: d.term,
            meaning: d.meaning,
            isAiAdded: true,
          };
          setGlossary((prev) => [newTerm, ...prev]);
          setSearchTerm("");
          try {
            const prevSaved = JSON.parse(
              window.localStorage.getItem(STORAGE_KEYS.glossary) || "[]"
            );
            window.localStorage.setItem(
              STORAGE_KEYS.glossary,
              JSON.stringify([newTerm, ...prevSaved])
            );
          } catch {}
          setAgentNotice(
            language === "si"
              ? "✓ නව රාජ්‍ය වචනය වචන මාලාවට ස්ථිරව සුරැකුණි!"
              : "✓ Official term saved permanently to Glossary!"
          );
        }
      } else if (section === "offices" && d?.office) {
        const newOffice: OfficeItem = {
          district: d.district || "Sri Lanka",
          office: d.office,
          phone: d.phone || "011-2691111",
          address: d.address || d.district || "Sri Lanka",
          isAiAdded: true,
        };
        setOffices((prev) => [newOffice, ...prev]);
        setSelectedDistrict("All");
        setSearchTerm("");
        try {
          const prevSaved = JSON.parse(
            window.localStorage.getItem(STORAGE_KEYS.offices) || "[]"
          );
          window.localStorage.setItem(
            STORAGE_KEYS.offices,
            JSON.stringify([newOffice, ...prevSaved])
          );
        } catch {}
        setAgentNotice(
          language === "si"
            ? "✓ නව කාර්යාලය සහ දුරකථන අංකය ස්ථිරව සුරැකුණි!"
            : "✓ DS Office & phone number saved permanently!"
        );
      }
    } catch {
      setAgentNotice("Network error while contacting AI Agent.");
    } finally {
      setAgentLoading(false);
    }
  }

  const districts = [
    "All",
    ...Array.from(new Set(offices.map((o) => o.district))),
  ];

  const filteredGlossary = glossary.filter((item) => {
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

  const filteredFaqs = faqs.filter((item) => {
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

  const filteredOffices = offices.filter((o) => {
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

  const filteredNews = govNews.filter((n) => {
    const q = searchTerm.trim().toLowerCase();
    if (!q) return true;
    return (
      n.title.en.toLowerCase().includes(q) ||
      n.title.si.toLowerCase().includes(q) ||
      n.summary.en.toLowerCase().includes(q) ||
      n.category.toLowerCase().includes(q)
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
                ? "පුරවැසි මගපෙන්වීම, කාර්යාල සහ රාජ්‍ය පුවත්"
                : language === "ta"
                  ? "குடிமக்கள் வழிகாட்டி, அலுவலகங்கள் & அரச செய்திகள்"
                  : "Citizen Knowledge Hub, DS Offices & Gov News"}
            </h2>
            <p className="text-xs text-rose-100">
              {language === "si"
                ? "AI මගින් සුරැකෙන FAQs • වචන මාලාව • ප්‍රාදේශීය ලේකම් කාර්යාල • නවතම රාජ්‍ය පුවත්"
                : language === "ta"
                  ? "AI கேள்விகள் • சொற்களஞ்சியம் • அலுவலகங்கள் • அரச செய்திகள்"
                  : "Auto-Saved FAQs • Official Glossary • DS Offices • Latest Sri Lanka Gov News"}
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

      {/* Sub-Tabs & AI Agent Search Bar (4 Tabs: FAQs, Glossary, DS Offices, Gov News) */}
      <div className="space-y-3 rounded-3xl border border-slate-200 bg-white p-3.5 shadow-2xs">
        <div className="grid grid-cols-4 gap-1 rounded-2xl bg-slate-100 p-1">
          <button
            type="button"
            onClick={() => {
              setSection("faq");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "faq"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <HelpCircle className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si" ? "FAQs" : language === "ta" ? "கேள்விகள்" : "FAQs"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("glossary");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "glossary"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Sparkles className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si"
                ? "වචන"
                : language === "ta"
                  ? "சொற்கள்"
                  : "Glossary"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("offices");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "offices"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Building2 className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si"
                ? "කාර්යාල"
                : language === "ta"
                  ? "அலுவலகம்"
                  : "DS Offices"}
            </span>
          </button>

          <button
            type="button"
            onClick={() => {
              setSection("news");
              setAgentNotice(null);
            }}
            className={`flex items-center justify-center gap-1 rounded-xl py-2 text-[11px] sm:text-xs font-extrabold transition ${
              section === "news"
                ? "bg-[#8D153A] text-white shadow-xs"
                : "text-slate-600 hover:text-slate-900"
            }`}
          >
            <Newspaper className="h-3.5 w-3.5 shrink-0" />
            <span>
              {language === "si"
                ? "පුවත්"
                : language === "ta"
                  ? "செய்திகள்"
                  : "Gov News"}
            </span>
          </button>
        </div>

        <form
          onSubmit={(e) => {
            e.preventDefault();
            void handleRunAiAgent(searchTerm);
          }}
          className="flex items-center gap-2"
        >
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              placeholder={
                section === "faq"
                  ? language === "si"
                    ? "ප්‍රශ්නයක් අසා Enter ඔබන්න (AI මගින් FAQ වෙත සුරැකේ)..."
                    : "Ask a question & press Enter to auto-save short FAQ..."
                  : section === "glossary"
                    ? language === "si"
                      ? "රාජ්‍ය වචනයක් සොයන්න හෝ AI මගින් සුරකින්න..."
                      : "Search or type an official term & press Enter to save..."
                    : section === "offices"
                      ? language === "si"
                        ? "ප්‍රාදේශීය ලේකම් කාර්යාලයක් සොයන්න හෝ සුරකින්න..."
                        : "Search or type a DS Office name & press Enter to save..."
                      : language === "si"
                        ? "නවතම රාජ්‍ය පුවත් සොයන්න..."
                        : "Search latest Sri Lanka government updates..."
              }
              className="w-full rounded-2xl border border-slate-200 bg-slate-50 py-2.5 pl-10 pr-4 text-sm text-slate-900 focus:border-[#8D153A] focus:bg-white focus:outline-none"
            />
          </div>

          {section !== "news" && searchTerm.trim().length >= 3 && (
            <button
              type="submit"
              disabled={agentLoading}
              className="inline-flex shrink-0 items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#EB7400] px-3.5 py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:opacity-95 active:scale-95 disabled:opacity-60"
            >
              {agentLoading ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <RefreshCw className="h-3.5 w-3.5" />
              )}
              <span>
                {agentLoading
                  ? "Saving..."
                  : language === "si"
                    ? "AI සුරකින්න"
                    : "AI Save"}
              </span>
            </button>
          )}
        </form>

        {agentNotice && (
          <div className="rounded-xl border border-emerald-200 bg-emerald-50 px-3.5 py-2 text-xs font-bold text-emerald-900">
            {agentNotice}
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
                  <div className="flex items-center gap-2 min-w-0">
                    <span className="text-xs font-extrabold text-slate-900 sm:text-sm">
                      {item.q[language] || item.q.en}
                    </span>
                    {item.isAiAdded && (
                      <span className="shrink-0 rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                        Saved
                      </span>
                    )}
                  </div>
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
              <div className="flex items-center justify-between gap-2">
                <span className="inline-block rounded-lg bg-teal-50 border border-teal-200 px-2 py-0.5 text-[10px] font-extrabold text-[#00534E]">
                  {language === "si"
                    ? "රාජ්‍ය පද මාලාව"
                    : language === "ta"
                      ? "அரச சொல்"
                      : "Official Term"}
                </span>
                {g.isAiAdded && (
                  <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                    Saved
                  </span>
                )}
              </div>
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
          <div className="relative flex items-center gap-1.5 rounded-2xl border border-slate-200 bg-white p-2 shadow-2xs">
            <button
              type="button"
              aria-label="Scroll districts left"
              onClick={() => {
                const el = document.getElementById("ds-districts-strip");
                el?.scrollBy({ left: -180, behavior: "smooth" });
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#00534E] hover:bg-emerald-50 hover:text-[#00534E] active:scale-95"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              id="ds-districts-strip"
              className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar py-0.5 scroll-smooth"
            >
              {districts.map((dist) => (
                <button
                  key={dist}
                  type="button"
                  onClick={() => setSelectedDistrict(dist)}
                  className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                    selectedDistrict === dist
                      ? "bg-[#00534E] text-white shadow-2xs"
                      : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-white"
                  }`}
                >
                  {dist}
                </button>
              ))}
            </div>

            <button
              type="button"
              aria-label="Scroll districts right"
              onClick={() => {
                const el = document.getElementById("ds-districts-strip");
                el?.scrollBy({ left: 180, behavior: "smooth" });
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-[#00534E] hover:bg-emerald-50 hover:text-[#00534E] active:scale-95"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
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
                    <div className="flex items-center justify-between gap-2">
                      <span className="rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-extrabold text-[#8D153A]">
                        {off.district} District
                      </span>
                      {off.isAiAdded && (
                        <span className="rounded-md bg-amber-100 px-1.5 py-0.5 text-[9px] font-extrabold text-amber-900">
                          Saved
                        </span>
                      )}
                    </div>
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

      {/* SECTION 4: Auto-Updating Sri Lanka Government News */}
      {section === "news" && (
        <div className="space-y-3">
          <div className="flex items-center justify-between px-1 text-xs">
            <span className="inline-flex items-center gap-1.5 font-bold text-emerald-800">
              <CheckCircle2 className="h-4 w-4 text-emerald-600" />
              <span>
                {language === "si"
                  ? "නිල .gov.lk මූලාශ්‍ර හරහා ස්වයංක්‍රීයව යාවත්කාලීන වන රාජ්‍ය පුවත්"
                  : language === "ta"
                    ? "அதிகாரப்பூர்வ .gov.lk மூலங்களிலிருந்து புதுப்பிக்கப்படும் செய்திகள்"
                    : "Auto-Synced Official Sri Lanka Government Updates"}
              </span>
            </span>
            {newsLoading && (
              <Loader2 className="h-4 w-4 animate-spin text-[#8D153A]" />
            )}
          </div>

          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
            {filteredNews.map((item) => (
              <article
                key={item.id}
                className="flex flex-col justify-between rounded-3xl border border-slate-200 bg-white p-4 shadow-2xs transition hover:border-teal-300 hover:shadow-md space-y-3"
              >
                <div className="space-y-2">
                  <div className="flex items-center justify-between gap-2 text-[10px]">
                    <span className="rounded-lg bg-rose-50 border border-rose-200 px-2 py-0.5 font-extrabold text-[#8D153A]">
                      {item.category}
                    </span>
                    <span className="font-semibold text-slate-400">
                      {item.date}
                    </span>
                  </div>

                  <h3 className="text-sm font-extrabold leading-snug text-slate-900">
                    {item.title[language] || item.title.en}
                  </h3>

                  <p className="text-xs leading-relaxed text-slate-600">
                    {item.summary[language] || item.summary.en}
                  </p>
                </div>

                <div className="flex items-center justify-between border-t border-slate-100 pt-2.5 text-xs">
                  <span className="font-bold text-[#00534E]">{item.source}</span>
                  <a
                    href={item.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-extrabold text-[#8D153A] hover:underline"
                  >
                    <span>
                      {language === "si"
                        ? "වැඩි විස්තර"
                        : language === "ta"
                          ? "மேலும் அறிய"
                          : "Read Notice"}
                    </span>
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </article>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
