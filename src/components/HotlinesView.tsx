"use client";

import { useMemo, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Clock,
  PhoneCall,
  Search,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import type { Language, ServiceRecord } from "@/lib/types";

interface HotlinesViewProps {
  language: Language;
  services?: ServiceRecord[];
}

interface HotlineEntry {
  num: string;
  name: { en: string; si: string; ta: string };
  dept: { en: string; si: string; ta: string };
  hours: { en: string; si: string; ta: string };
  category: string;
  urgent?: boolean;
  isAutoDiscovered?: boolean;
}

const CATEGORY_LABELS: Record<string, { en: string; si: string; ta: string }> = {
  All: { en: "All", si: "සියල්ල", ta: "அனைத்தும்" },
  Emergency: { en: "Emergency", si: "හදිසි ඇමතුම්", ta: "அவசரம்" },
  General: { en: "General", si: "පොදු", ta: "பொது" },
  Identity: { en: "Identity", si: "අනන්‍යතා", ta: "அடையாளம்" },
  Transport: { en: "Transport", si: "ප්‍රවාහන", ta: "போக்குவரத்து" },
  Employment: { en: "Employment", si: "රැකියා", ta: "வேலைவாய்ப்பு" },
  Utilities: { en: "Utilities", si: "විදුලිය හා ජලය", ta: "மின்சாரம் & நீர்" },
  "Business & Tax": { en: "Business & Tax", si: "ව්‍යාපාර හා බදු", ta: "வணிகம் & வரி" },
  Education: { en: "Education", si: "අධ්‍යාපන", ta: "கல்வி" },
  Welfare: { en: "Welfare", si: "සුබසාධන", ta: "நலன்புரி" },
  "Health & Legal": { en: "Health & Legal", si: "සෞඛ්‍ය හා නීති", ta: "சுகாதாரம் & சட்டம்" },
  "Department Direct": { en: "Department Direct", si: "දෙපාර්තමේන්තු", ta: "திணைக்களம்" },
};

const CORE_GOV_HOTLINES: HotlineEntry[] = [
  {
    num: "1919",
    name: { en: "Government Information Centre (GIC)", si: "රාජ්‍ය තොරතුරු කේන්ද්‍රය (1919)", ta: "அரச தகவல் நிலையம் (1919)" },
    dept: { en: "All Sri Lankan Government Services & Inquiries", si: "සියලුම ශ්‍රී ලංකා රාජ්‍ය සේවා සහ විමසීම්", ta: "அனைத்து இலங்கை அரச சேவைகள் மற்றும் விசாரணைகள்" },
    hours: { en: "8:00 AM – 8:00 PM (Daily)", si: "පෙ.ව. 8:00 – ප.ව. 8:00 (දිනපතා)", ta: "காலை 8:00 – இரவு 8:00 (தினமும்)" },
    category: "General",
  },
  {
    num: "119",
    name: { en: "Sri Lanka Police Emergency", si: "ශ්‍රී ලංකා පොලිස් හදිසි ඇමතුම්", ta: "இலங்கை பொலிஸ் அவசர அழைப்பு" },
    dept: { en: "24/7 Police Emergency & Crime Reporting", si: "පැය 24 පොලිස් හදිසි සහාය සහ පැමිණිලි", ta: "24 மணிநேர பொலிஸ் அவசர உதவி மற்றும் புகார்கள்" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
    urgent: true,
  },
  {
    num: "1990",
    name: { en: "Suwa Seriya Emergency Ambulance", si: "සුව සැරිය හදිසි ගිලන් රථ සේවාව", ta: "சுவ செரிய அவசர அம்புலன்ஸ் சேவை" },
    dept: { en: "Free Pre-Hospital Emergency Ambulance Service", si: "නොමිලේ හදිසි ගිලන් රථ සහ වෛද්‍ය සේවාව", ta: "இலவச அவசர அம்புலன்ஸ் மருத்துவ சேவை" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
    urgent: true,
  },
  {
    num: "110",
    name: { en: "Fire & Rescue Service", si: "ගිනි නිවීමේ සහ ගලවා ගැනීමේ සේවාව", ta: "தீயணைப்பு மற்றும் மீட்புப் படை" },
    dept: { en: "Fire Brigade & Emergency Rescue Operations", si: "හදිසි ගිනි නිවීමේ සහ ගලවා ගැනීමේ ඒකකය", ta: "தீயணைப்பு மற்றும் அவசர மீட்பு பிரிவு" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
    urgent: true,
  },
  {
    num: "117",
    name: { en: "Disaster Management Centre (DMC)", si: "ආපදා කළමනාකරණ මධ්‍යස්ථානය", ta: "அனர்த்த முகாமைத்துவ நிலையம்" },
    dept: { en: "Floods, Landslides & Weather Emergency Alerts", si: "ගංවතුර, නායයෑම් සහ හදිසි කාලගුණ ආපදා", ta: "வெள்ளம், மண்சரிவு மற்றும் வானிலை அவசர உதவி" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
    urgent: true,
  },
  {
    num: "118",
    name: { en: "National Security & Defence Emergency", si: "ජාතික ආරක්ෂක හදිසි ඇමතුම්", ta: "தேசிய பாதுகாப்பு அவசர அழைப்பு" },
    dept: { en: "National Emergency & Defence Assistance", si: "ජාතික හදිසි ආපදා සහ ආරක්ෂක සහාය", ta: "தேசிய அவசர மற்றும் பாதுகாப்பு உதவி" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Emergency",
    urgent: true,
  },
  {
    num: "1901",
    name: { en: "Department for Registration of Persons (NIC)", si: "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව", ta: "ஆட்பதிவுத் திணைக்களம்" },
    dept: { en: "National Identity Card (NIC) Status & Inquiries", si: "ජාතික හැඳුනුම්පත් තත්ත්වය සහ විමසීම්", ta: "தேசிய அடையாள அட்டை நிலை மற்றும் விசாரணைகள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Identity",
  },
  {
    num: "1962",
    name: { en: "Department of Immigration & Emigration", si: "ආගමන හා විගමන දෙපාර්තමේන්තුව", ta: "குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம்" },
    dept: { en: "Passport Appointments, One-Day & Visa Services", si: "විදේශ ගමන් බලපත්‍ර, එක්දින සහ වීසා සේවා", ta: "கடவுச்சீட்டு, ஒரு நாள் மற்றும் விசா சேவைகள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Identity",
  },
  {
    num: "1912",
    name: { en: "Department of Motor Traffic (DMT)", si: "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව", ta: "மோட்டார் போக்குவரத்துத் திணைக்களம்" },
    dept: { en: "Driving License, Vehicle Registration & Transfers", si: "රියදුරු බලපත්‍ර, වාහන ලියාපදිංචිය සහ පැවරීම්", ta: "சாரதி அனுமதிப்பத்திரம், வாகனப் பதிவு மற்றும் மாற்றம்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Transport",
  },
  {
    num: "1959",
    name: { en: "Sri Lanka Railways Inquiries", si: "ශ්‍රී ලංකා දුම්රිය දෙපාර්තමේන්තුව", ta: "இலங்கை புகையிரத திணைக்களம்" },
    dept: { en: "Train Schedules, Seat Reservations & Parcel Service", si: "දුම්රිය කාලසටහන් සහ ආසන වෙන්කිරීම්", ta: "புகையிரத நேர அட்டவணை மற்றும் ஆசன முன்பதிவு" },
    hours: { en: "24/7 Inquiry Line", si: "පැය 24 තොරතුරු අංකය", ta: "24 மணி நேர விசாரணை" },
    category: "Transport",
  },
  {
    num: "1969",
    name: { en: "Expressway & Road Development Authority (RDA)", si: "මාර්ග සංවර්ධන අධිකාරිය (RDA)", ta: "வீதி அபிவிருத்தி அதிகாரசபை" },
    dept: { en: "Expressway Assistance, Road Hazards & Tolls", si: "අධිවේගී මාර්ග හදිසි සහාය සහ මාර්ග තොරතුරු", ta: "அதிவேக நெடுஞ்சாலை உதவி மற்றும் சாலைத் தகவல்" },
    hours: { en: "24/7 Emergency", si: "පැය 24 හදිසි සේවාව", ta: "24 மணி நேர அவசர சேவை" },
    category: "Transport",
  },
  {
    num: "1955",
    name: { en: "National Transport Commission (NTC)", si: "ජාතික ගමනාගමන කොමිෂන් සභාව", ta: "தேசிய போக்குவரத்து ஆணைக்குழு" },
    dept: { en: "Inter-Provincial Bus Timetables & Passenger Complaints", si: "අන්තර් පළාත් බස් කාලසටහන් සහ මගී පැමිණිලි", ta: "மாகாணங்களுக்கு இடையிலான பேருந்து நேர அட்டவணை & புகார்கள்" },
    hours: { en: "24/7 Hotline", si: "පැය 24 පුරා සේවාව", ta: "24 மணி நேர சேவை" },
    category: "Transport",
  },
  {
    num: "1989",
    name: { en: "Sri Lanka Bureau of Foreign Employment (SLBFE)", si: "ශ්‍රී ලංකා විදේශ සේවා නියුක්ති කාර්යාංශය", ta: "இலங்கை வெளிநாட்டு வேலைவாய்ப்புப் பணியகம்" },
    dept: { en: "Foreign Job Registration, Welfare & Migrant Support", si: "විදේශ රැකියා ලියාපදිංචිය සහ සුබසාධන සහාය", ta: "வெளிநாட்டு வேலைப் பதிவு மற்றும் நலன்புரி உதவி" },
    hours: { en: "24/7 Hotline", si: "පැය 24 පුරා සේවාව", ta: "24 மணி நேர சேவை" },
    category: "Employment",
  },
  {
    num: "1918",
    name: { en: "Department of Labour", si: "කම්කරු දෙපාර්තමේන්තුව", ta: "தொழில் திணைக்களம்" },
    dept: { en: "EPF Claims, Employee Rights & Workplace Disputes", si: "EPF හිමිකම්, සේවක අයිතිවාසිකම් සහ කම්කරු පැමිණිලි", ta: "EPF கோரிக்கைகள், தொழிலாளர் உரிமைகள் மற்றும் புகார்கள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Employment",
  },
  {
    num: "1987",
    name: { en: "Ceylon Electricity Board (CEB)", si: "ලංකා විදුලිබල මණ්ඩලය", ta: "இலங்கை மின்சார சபை" },
    dept: { en: "New Electricity Connections, Billing & Breakdowns", si: "නව විදුලි සබඳතා, බිල්පත් සහ විදුලි බිඳවැටීම්", ta: "புதிய மின் இணைப்புகள், கட்டணங்கள் மற்றும் பழுதுகள்" },
    hours: { en: "24/7 Call Centre", si: "පැය 24 ඇමතුම් මධ්‍යස්ථානය", ta: "24 மணி நேர அழைப்பு நிலையம்" },
    category: "Utilities",
  },
  {
    num: "1910",
    name: { en: "Lanka Electricity Company (LECO)", si: "ලංකා විදුලි පුද්ගලික සමාගම (LECO)", ta: "லங்கா மின்சார நிறுவனம் (LECO)" },
    dept: { en: "LECO Power Breakdowns, Metering & Account Support", si: "LECO විදුලි බිඳවැටීම් සහ ගිණුම් තොරතුරු", ta: "LECO மின் தடைகள் மற்றும் கணக்கு விபரங்கள்" },
    hours: { en: "24/7 Call Centre", si: "පැය 24 ඇමතුම් මධ්‍යස්ථානය", ta: "24 மணி நேர அழைப்பு நிலையம்" },
    category: "Utilities",
  },
  {
    num: "1939",
    name: { en: "National Water Supply & Drainage Board", si: "ජාතික ජල සම්පාදන හා ජලාපවහන මණ්ඩලය", ta: "தேசிய நீர் வழங்கல் மற்றும் வடிகாலமைப்புச் சபை" },
    dept: { en: "New Water Connections, Leaks & Billing", si: "නව ජල සබඳතා, ජල කාන්දු සහ බිල්පත්", ta: "புதிய நீர் இணைப்புகள் மற்றும் கட்டணங்கள்" },
    hours: { en: "24/7 Call Centre", si: "පැය 24 ඇමතුම් මධ්‍යස්ථානය", ta: "24 மணி நேர அழைப்பு நிலையம்" },
    category: "Utilities",
  },
  {
    num: "1944",
    name: { en: "Inland Revenue Department (IRD)", si: "දේශීය ආදායම් දෙපාර්තමේන්තුව", ta: "உள்நாட்டு இறைவரித் திணைக்களம்" },
    dept: { en: "TIN Registration, Income Tax & RAMIS Support", si: "TIN ලියාපදිංචිය, ආදායම් බදු සහ RAMIS සහාය", ta: "TIN பதிவு, வருமான வரி மற்றும் RAMIS உதவி" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Business & Tax",
  },
  {
    num: "1977",
    name: { en: "Consumer Affairs Authority (CAA)", si: "පාරිභෝගික කටයුතු පිළිබඳ අධිකාරිය", ta: "நுகர்வோர் விவகார அதிகாரசபை" },
    dept: { en: "Overpricing, Expired Goods & Consumer Complaints", si: "වැඩි මිලට විකිණීම, කල් ඉකුත් වූ භාණ්ඩ සහ පාරිභෝගික පැමිණිලි", ta: "அதிக விலை, காலாவதியான பொருட்கள் & நுகர்வோர் புகார்கள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Business & Tax",
  },
  {
    num: "1911",
    name: { en: "University Grants Commission (UGC)", si: "විශ්වවිද්‍යාල ප්‍රතිපාදන කොමිෂන් සභාව", ta: "பல்கலைக்கழக மானியங்கள் ஆணைக்குழு" },
    dept: { en: "University Admissions, Z-Score & Student Inquiries", si: "විශ්වවිද්‍යාල ප්‍රවේශය, Z-Score සහ ශිෂ්‍ය විමසීම්", ta: "பல்கலைக்கழக அனுமதி மற்றும் மாணவர் விசாரணைகள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Education",
  },
  {
    num: "1988",
    name: { en: "Ministry of Education Hotline", si: "අධ්‍යාපන අමාත්‍යාංශය", ta: "கல்வி அமைச்சு" },
    dept: { en: "School Admissions, Teacher & Education Inquiries", si: "පාසල් ඇතුළත් කිරීම් සහ අධ්‍යාපන තොරතුරු", ta: "பாடசாலை அனுமதி மற்றும் கல்வித் தகவல்கள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Education",
  },
  {
    num: "1915",
    name: { en: "Department of Examinations", si: "විභාග දෙපාර්තමේන්තුව", ta: "பரீட்சைத் திணைக்களம்" },
    dept: { en: "O/L, A/L Results, Certificates & Exam Verification", si: "සා.පෙළ / උ.පෙළ ප්‍රතිඵල සහ සහතික පත්‍ර සත්‍යාපනය", ta: "சாதாரண / உயர்தரப் பரீட்சை முடிவுகள் மற்றும் சான்றிதழ்கள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Education",
  },
  {
    num: "1938",
    name: { en: "Women & Child Helpline", si: "කාන්තා හා ළමා උපකාරක සේවාව", ta: "பெண்கள் மற்றும் சிறுவர் உதவி சேவை" },
    dept: { en: "Protection, Legal Aid & 24/7 Confidential Support", si: "ආරක්ෂාව, නීති ආධාර සහ පැය 24 රහසිගත සහාය", ta: "பாதுகாப்பு, சட்ட உதவி மற்றும் 24 மணிநேர ஆதரவு" },
    hours: { en: "24/7 Free Confidential", si: "පැය 24 නොමිලේ රහසිගත සේවාව", ta: "24 மணி நேர இலவச சேவை" },
    category: "Welfare",
  },
  {
    num: "1929",
    name: { en: "National Child Protection Authority (NCPA)", si: "ජාතික ළමා ආරක්ෂක අධිකාරිය", ta: "தேசிய சிறுவர் பாதுகாப்பு அதிகாரசபை" },
    dept: { en: "Child Rights, Safety & Emergency Reporting", si: "ළමා අයිතිවාසිකම් සහ ආරක්ෂාව පිළිබඳ පැමිණිලි", ta: "சிறுவர் உரிமைகள் மற்றும் பாதுகாப்பு புகார்கள்" },
    hours: { en: "24/7 Free Hotline", si: "පැය 24 නොමිලේ සේවාව", ta: "24 மணி நேர இலவச சேவை" },
    category: "Welfare",
  },
  {
    num: "1924",
    name: { en: "Welfare Benefits Board (Aswesuma)", si: "සුබසාධක ප්‍රතිලාභ මණ්ඩලය (අස්වැසුම)", ta: "நலன்புரி நன்மைகள் சபை (அஸ்வெசும)" },
    dept: { en: "Aswesuma Welfare Allowances, Appeals & Status", si: "අස්වැසුම දීමනා, අභියාචනා සහ ගෙවීම් විමසීම්", ta: "அஸ்வெசும கொடுப்பனவுகள், மேல்முறையீடுகள் & நிலை" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Welfare",
  },
  {
    num: "1906",
    name: { en: "Department of Pensions", si: "විශ්‍රාම වැටුප් දෙපාර්තමේන්තුව", ta: "ஓய்வூதியத் திணைக்களம்" },
    dept: { en: "Public Service Pensions, W&OP & Agrahara Inquiries", si: "රාජ්‍ය සේවා විශ්‍රාම වැටුප්, W&OP සහ අග්‍රහාර තොරතුරු", ta: "அரச ஓய்வூதியம், W&OP மற்றும் அக்ரஹார விபரங்கள்" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "Welfare",
  },
  {
    num: "1999",
    name: { en: "Suwasariya Ministry of Health Helpline", si: "සෞඛ්‍ය අමාත්‍යාංශ උපකාරක සේවාව", ta: "சுகாதார அமைச்சு உதவி சேவை" },
    dept: { en: "Medical Advice, Dengue Alerts & Public Health Info", si: "වෛද්‍ය උපදෙස්, ඩෙංගු දැනුම්දීම් සහ මහජන සෞඛ්‍ය තොරතුරු", ta: "மருத்துவ ஆலோசனை மற்றும் பொது சுகாதார தகவல்கள்" },
    hours: { en: "24/7 Health Line", si: "පැය 24 සෞඛ්‍ය සේවාව", ta: "24 மணி நேர சுகாதார சேவை" },
    category: "Health & Legal",
  },
  {
    num: "1984",
    name: { en: "National Dangerous Drugs Control Board", si: "අන්තරායකර ඖෂධ පාලක ජාතික මණ්ඩලය", ta: "அபாயகர ஔடதங்கள் கட்டுப்பாட்டுச் சபை" },
    dept: { en: "Drug Prevention, Counselling & Rehabilitation", si: "මත්ද්‍රව්‍ය නිවාරණ, උපදේශන සහ පුනරුත්ථාපන සේවාව", ta: "போதைப்பொருள் தடுப்பு மற்றும் புனர்வாழ்வு உதவி" },
    hours: { en: "24/7 Confidential", si: "පැය 24 රහසිගත සේවාව", ta: "24 மணி நேர ரகசிய சேவை" },
    category: "Health & Legal",
  },
  {
    num: "1954",
    name: { en: "Bribery or Corruption Commission (CIABOC)", si: "අල්ලස් හෝ දූෂණ චෝදනා විමර්ශන කොමිෂන් සභාව", ta: "இலஞ்சம் மற்றும் ஊழல் விசாரணை ஆணைக்குழு" },
    dept: { en: "Report Bribery or Public Sector Corruption", si: "අල්ලස් හෝ රාජ්‍ය අංශයේ දූෂණ පැමිණිලි කිරීම", ta: "இலஞ்சம் அல்லது ஊழல் குறித்து புகாரளிக்க" },
    hours: { en: "24/7 Reporting Line", si: "පැය 24 පැමිණිලි අංකය", ta: "24 மணி நேர புகார் எண்" },
    category: "Health & Legal",
  },
  {
    num: "1900",
    name: { en: "Sri Lanka Telecom (SLT-MOBITEL)", si: "ශ්‍රී ලංකා ටෙලිකොම් (SLT-MOBITEL)", ta: "இலங்கை டெலிகொம் (SLT-MOBITEL)" },
    dept: { en: "Fixed Line, Fiber Broadband & Bill Inquiries", si: "ස්ථාවර දුරකථන, ෆයිබර් අන්තර්ජාල සහ බිල්පත්", ta: "நிலையான தொலைபேசி, ஃபைபர் இணையம் & கட்டணங்கள்" },
    hours: { en: "24/7 Customer Support", si: "පැය 24 පාරිභෝගික සේවාව", ta: "24 மணி நேர வாடிக்கையாளர் சேவை" },
    category: "Utilities",
  },
  {
    num: "1920",
    name: { en: "Department of Agriculture (Govi Sahana)", si: "කෘෂිකර්ම දෙපාර්තමේන්තුව (ගොවි සහන)", ta: "விவசாயத் திணைக்களம் (விவசாய உதவி)" },
    dept: { en: "Crop Advisory, Fertilizer & Farmer Support", si: "වගා උපදෙස්, පොහොර සහ ගොවි සහන තොරතුරු", ta: "பயிர் ஆலோசனை, உரம் மற்றும் விவசாயி உதவி" },
    hours: { en: "8:30 AM – 4:15 PM (Mon–Fri)", si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)", ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)" },
    category: "General",
  },
  {
    num: "1966",
    name: { en: "Sri Lanka Tourism Hotline", si: "ශ්‍රී ලංකා සංචාරක සංවර්ධන අධිකාරිය", ta: "இலங்கை சுற்றுலா உதவி சேவை" },
    dept: { en: "24/7 Tourist Assistance & Information", si: "පැය 24 සංචාරක තොරතුරු සහ හදිසි සහාය", ta: "24 மணி நேர சுற்றுலா தகவல் மற்றும் உதவி" },
    hours: { en: "24/7 Multilingual", si: "පැය 24 භාෂා 3න්ම සේවාව", ta: "24 மணி நேர சேவை" },
    category: "General",
  },
];

export function HotlinesView({ language, services = [] }: HotlinesViewProps) {
  const [query, setQuery] = useState("");
  const [selectedCat, setSelectedCat] = useState("All");

  const allHotlines = useMemo(() => {
    const map = new Map<string, HotlineEntry>();
    for (const h of CORE_GOV_HOTLINES) {
      map.set(h.num, h);
    }

    for (const svc of services) {
      const blob = JSON.stringify(svc);
      const matches = blob.match(/\b(19\d{2}|0\d{2}[-\s]?\d{7})\b/g) || [];
      for (const rawNum of matches) {
        const cleanNum = rawNum.replace(/\s+/g, "");
        if (!map.has(cleanNum)) {
          map.set(cleanNum, {
            num: cleanNum,
            name: svc.department,
            dept: svc.title,
            hours: {
              en: "8:30 AM – 4:15 PM (Mon–Fri)",
              si: "පෙ.ව. 8:30 – ප.ව. 4:15 (සඳුදා–සිකුරාදා)",
              ta: "காலை 8:30 – மாலை 4:15 (திங்கள்–வெள்ளி)",
            },
            category: "Department Direct",
            isAutoDiscovered: true,
          });
        }
      }
    }

    return Array.from(map.values());
  }, [services]);

  const categories = useMemo(() => {
    const cats = new Set<string>(["All"]);
    for (const h of allHotlines) cats.add(h.category);
    return Array.from(cats);
  }, [allHotlines]);

  const filtered = allHotlines.filter((h) => {
    if (selectedCat !== "All" && h.category !== selectedCat) return false;
    const q = query.trim().toLowerCase();
    if (!q) return true;
    return (
      h.num.toLowerCase().includes(q) ||
      h.name.en.toLowerCase().includes(q) ||
      h.name.si.toLowerCase().includes(q) ||
      h.name.ta.toLowerCase().includes(q) ||
      h.dept.en.toLowerCase().includes(q) ||
      h.dept.si.toLowerCase().includes(q) ||
      h.dept.ta.toLowerCase().includes(q)
    );
  });

  return (
    <section className="space-y-5 animate-fade-up">
      {/* Unified Header Card matching DS Offices & Citizen Tools */}
      <div className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex items-center gap-3">
          <div className="rounded-xl bg-civic-maroon/10 p-2.5 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <PhoneCall className="h-5 w-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
              {language === "si"
                ? "රාජ්‍ය සහ හදිසි දුරකථන අංක (Official Gov Hotlines)"
                : language === "ta"
                  ? "அரச மற்றும் அவசர தொலைபேசி எண்கள்"
                  : "Sri Lanka Official Government & Emergency Hotlines"}
            </h2>
            <p className="text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
              {language === "si"
                ? `සියලුම නිල කෙටි අංක ${allHotlines.length} • ඇමතීමට අංකය මත ඔබන්න`
                : language === "ta"
                  ? `அனைத்து அதிகாரப்பூர்வ எண்கள் ${allHotlines.length} • அழைக்க எண்ணைத் தட்டவும்`
                  : `All ${allHotlines.length} official shortcodes & department numbers • Tap any card to call`}
            </p>
          </div>
        </div>

        {/* Search + Category Filter Strip */}
        <div className="mt-5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder={
                language === "si"
                  ? "අංකය හෝ දෙපාර්තමේන්තුව සොයන්න (උදා: 1919, විදේශ ගමන්, විදුලිය, අස්වැසුම)..."
                  : language === "ta"
                    ? "எண் அல்லது திணைக்களத்தைத் தேடுங்கள் (எ.கா. 1919, கடவுச்சீட்டு)..."
                    : "Search hotline by number or department (e.g. 1919, Passport, DMT, CEB, Aswesuma)..."
              }
              className="h-11 w-full rounded-xl border border-slate-200 bg-slate-50 pl-10 pr-4 text-sm text-slate-900 placeholder:text-slate-400 outline-none transition focus:border-civic-maroon dark:border-slate-800 dark:bg-slate-900/90 dark:text-slate-100 dark:placeholder:text-slate-500 dark:focus:border-amber-400"
            />
          </div>

          <div className="relative flex items-center gap-1.5">
            <button
              type="button"
              aria-label="Scroll hotline categories left"
              onClick={() => {
                const el = document.getElementById("hotline-cats-strip");
                el?.scrollBy({ left: -180, behavior: "smooth" });
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-civic-maroon hover:text-civic-maroon active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>

            <div
              id="hotline-cats-strip"
              className="flex flex-1 gap-1.5 overflow-x-auto no-scrollbar py-0.5 scroll-smooth"
            >
              {categories.map((cat) => {
                const label = CATEGORY_LABELS[cat]?.[language] || cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setSelectedCat(cat)}
                    className={`shrink-0 rounded-full px-3.5 py-1.5 text-xs font-bold transition ${
                      selectedCat === cat
                        ? "bg-civic-maroon text-white shadow-2xs dark:bg-amber-500 dark:text-slate-950"
                        : "border border-slate-200 bg-slate-50 text-slate-600 hover:bg-white dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                    }`}
                  >
                    {label}
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              aria-label="Scroll hotline categories right"
              onClick={() => {
                const el = document.getElementById("hotline-cats-strip");
                el?.scrollBy({ left: 180, behavior: "smooth" });
              }}
              className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-slate-200 bg-slate-50 text-slate-700 transition hover:border-civic-maroon hover:text-civic-maroon active:scale-95 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:border-amber-400 dark:hover:text-amber-300"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      {/* Hotlines Grid */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
        {filtered.map((h) => {
          const catLabel = CATEGORY_LABELS[h.category]?.[language] || h.category;
          return (
            <div
              key={h.num}
              className="flex items-center justify-between gap-3 rounded-2xl border border-stone-200/80 bg-white p-5 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] transition-all duration-200 hover:-translate-y-0.5 hover:border-[#8D153A]/30 hover:shadow-[0_12px_30px_-6px_rgba(141,21,58,0.12)] dark:border-slate-800/90 dark:bg-[#131A2A] dark:shadow-none dark:hover:border-amber-400/40"
            >
              <div className="min-w-0 space-y-1.5">
                <div className="flex flex-wrap items-center gap-1.5">
                  <span
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                      h.urgent
                        ? "bg-rose-500/10 text-rose-700 ring-1 ring-rose-500/25 dark:bg-rose-500/15 dark:text-rose-300 dark:ring-rose-500/30"
                        : "bg-civic-maroon/10 text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300"
                    }`}
                  >
                    {h.urgent && (
                      <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-rose-500" />
                    )}
                    {catLabel}
                  </span>
                  {h.isAutoDiscovered && (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2 py-0.5 text-[10px] font-bold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      <Sparkles className="h-2.5 w-2.5" />
                      {language === "si" ? "නව" : language === "ta" ? "புதியது" : "Auto-Synced"}
                    </span>
                  )}
                  <span className="inline-flex items-center gap-1 text-[11px] text-slate-500 dark:text-slate-400">
                    <Clock className="h-3 w-3" /> {h.hours[language] || h.hours.en}
                  </span>
                </div>
                <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">
                  {h.name[language] || h.name.en}
                </h3>
                <p className="text-xs text-slate-600 dark:text-slate-400">
                  {h.dept[language] || h.dept.en}
                </p>
              </div>

              <a
                href={`tel:${h.num}`}
                className="inline-flex h-10 w-24 shrink-0 items-center justify-center gap-1.5 rounded-xl bg-civic-maroon px-3 text-sm font-extrabold tabular-nums text-white shadow-xs transition hover:opacity-95 active:scale-95 dark:bg-amber-500 dark:text-slate-950"
              >
                <PhoneCall className="h-3.5 w-3.5 shrink-0" />
                <span>{h.num}</span>
              </a>
            </div>
          );
        })}
      </div>

      {/* Footer Notice */}
      <div className="flex items-center gap-2 rounded-2xl border border-slate-200/80 bg-white p-4 text-xs text-slate-700 dark:border-slate-800 dark:bg-[#0F172A] dark:text-slate-300">
        <ShieldAlert className="h-4 w-4 shrink-0 text-civic-maroon dark:text-amber-400" />
        <span>
          {language === "si"
            ? "ඕනෑම දේශීය ජංගම හෝ ස්ථාවර දුරකථන ජාලයකින් මෙම ඉලක්කම් 4 කෙටි අංක වෙත ඇමතිය හැක."
            : language === "ta"
              ? "எந்தவொரு உள்ளூர் தொலைபேசி வலையமைப்பிலிருந்தும் இந்த 4 இலக்க குறுகிய எண்களை அழைக்கலாம்."
              : "All Sri Lankan Government short codes and direct department numbers are accessible from any local mobile or landline network."}
        </span>
      </div>
    </section>
  );
}
