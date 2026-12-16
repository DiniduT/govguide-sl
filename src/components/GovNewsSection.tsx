"use client";

import { useEffect, useMemo, useState } from "react";
import { createPortal } from "react-dom";
import {
  ArrowRight,
  CheckSquare,
  ChevronDown,
  Clock,
  ExternalLink,
  Newspaper,
  Radio,
  ShieldCheck,
  X,
} from "lucide-react";
import type { Language } from "@/lib/types";

export type NewsCategory =
  | "live_news"
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

interface GovNewsSectionProps {
  language: Language;
  onSelectServiceSlug?: (slug: string) => void;
}

interface LocalizedEntry {
  title: string;
  summary: string;
  articleBody: string[];
}

interface OfficialBulletin {
  id: string;
  category: NewsCategory;
  source: string;
  url: string;
  relatedServiceSlug?: string;
  publishedDate?: string;
  isLive?: boolean;
  en: LocalizedEntry;
  si: LocalizedEntry;
  ta: LocalizedEntry;
}

interface LiveApiArticle {
  id: string;
  title: { en: string; si: string; ta: string };
  summary: { en: string; si: string; ta: string };
  source: string;
  url: string;
  publishedAt?: string;
}

const OFFICIAL_BULLETINS: OfficialBulletin[] = [
  {
    id: "gov-passport",
    category: "identity",
    source: "immigration.gov.lk",
    url: "https://immigration.gov.lk",
    relatedServiceSlug: "passport-all-countries",
    en: {
      title: "Passport Online Appointment System — Normal & One-Day Service Slots",
      summary:
        "Mandatory online date & time reservation required before visiting Battaramulla or regional offices for new passports and renewals.",
      articleBody: [
        "All applicants applying for a new Sri Lankan passport or renewal must reserve an online appointment slot on immigration.gov.lk prior to visiting the Department of Immigration and Emigration.",
        "Obtain an ICAO-certified studio photo receipt before attending your appointment. For urgent inquiries, contact hotline 1962.",
      ],
    },
    si: {
      title: "විදේශ ගමන් බලපත්‍ර (Passport) මාර්ගගත දින වෙන් කිරීම — සාමාන්‍ය සහ එක්දින සේවා",
      summary:
        "සාමාන්‍ය සහ එක්දින පාස්පෝට් සේවාවන් සඳහා බත්තරමුල්ල හෝ ප්‍රාදේශීය කාර්යාල වෙත පැමිණීමට පෙර මාර්ගගතව දිනයක් වෙන් කිරීම අනිවාර්ය වේ.",
      articleBody: [
        "නව විදේශ ගමන් බලපත්‍රයක් ලබා ගැනීමට හෝ අලුත් කිරීමට පැමිණෙන සියලුම අයදුම්කරුවන් immigration.gov.lk හරහා කලින් දිනයක් වෙන් කර ගත යුතුය.",
        "පැමිණීමට පෙර අනුමත ඡායාරූප ශාලාවකින් ICAO ඡායාරූප රිසිට්පත ලබා ගන්න. ක්ෂණික ඇමතුම්: 1962.",
      ],
    },
    ta: {
      title: "கடவுச்சீட்டு (Passport) இணையவழி நேர ஒதுக்கீடு — சாதாரண மற்றும் ஒருநாள் சேவை",
      summary:
        "சாதாரண மற்றும் ஒருநாள் கடவுச்சீட்டு சேவைகளுக்கு பத்தரமுல்லை அல்லது பிராந்திய அலுவலகங்களுக்குச் செல்வதற்கு முன் நேரத்தை ஒதுக்குவது கட்டாயமாகும்.",
      articleBody: [
        "புதிய கடவுச்சீட்டு பெற அல்லது புதுப்பிக்க விண்ணப்பிப்பவர்கள் immigration.gov.lk மூலம் முன்கூட்டியே நேரத்தை ஒதுக்குவது கட்டாயமாகும்.",
        "அங்கீகரிக்கப்பட்ட புகைப்பட நிலையத்திலிருந்து ICAO புகைப்பட ரசீதைப் பெற்றுக்கொள்ளவும். அவசர இலக்கம்: 1962.",
      ],
    },
  },
  {
    id: "gov-drp-nic",
    category: "identity",
    source: "drp.gov.lk",
    url: "https://drp.gov.lk",
    relatedServiceSlug: "nic-application",
    en: {
      title: "National Identity Card (NIC) One-Day Service & Application Status Tracking",
      summary:
        "Apply for new, lost, or amended Smart NICs via your Grama Niladhari and Divisional Secretariat, or check printing status online.",
      articleBody: [
        "Applications for new National Identity Cards (at age 15+), lost NIC replacements, and name/address corrections must be certified by your Grama Niladhari and Divisional Secretariat.",
        "Studio photographs must be obtained from a DRP-registered photographer who issues an electronic photo receipt. Hotline: 1919.",
      ],
    },
    si: {
      title: "ජාතික හැඳුනුම්පත (NIC) එක්දින සේවාව සහ අයදුම්පත් තත්ත්වය පරීක්ෂා කිරීම",
      summary:
        "නව, නැති වූ හෝ සංශෝධිත ජාතික හැඳුනුම්පත් සඳහා ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් කාර්යාලය හරහා අයදුම් කිරීමේ උපදෙස්.",
      articleBody: [
        "වයස අවුරුදු 15 සම්පූර්ණ වූ අය සඳහා නව හැඳුනුම්පත්, නැති වූ හැඳුනුම්පත් සහ සංශෝධන සඳහා ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් සහතිකය අනිවාර්ය වේ.",
        "පුද්ගලයන් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුවේ (DRP) ලියාපදිංචි ඡායාරූප ශාලාවකින් ඡායාරූප රිසිට්පත ලබා ගන්න.",
      ],
    },
    ta: {
      title: "தேசிய அடையாள அட்டை (NIC) ஒருநாள் சேவை & விண்ணப்ப நிலை",
      summary:
        "புதிய, தொலைந்த அல்லது திருத்தப்பட்ட தேசிய அடையாள அட்டைகளுக்கு கிராம உத்தியோகத்தர் மற்றும் பிரதேச செயலகம் மூலம் விண்ணப்பிக்கும் வழிமுறைகள்.",
      articleBody: [
        "புதிய தேசிய அடையாள அட்டை, தொலைந்த அடையாள அட்டை மற்றும் திருத்தங்களுக்கு கிராம உத்தியோகத்தர் மற்றும் பிரதேச செயலாளர் சான்று கட்டாயமாகும்.",
        "DRP பதிவுசெய்யப்பட்ட புகைப்பட நிலையத்திலிருந்து புகைப்பட ரசீதைப் பெற்றுக்கொள்ளவும்.",
      ],
    },
  },
  {
    id: "gov-doenets",
    category: "exams",
    source: "doenets.lk",
    url: "https://doenets.lk",
    relatedServiceSlug: "exam-certificate-doenets",
    en: {
      title: "Department of Examinations — Exam Results, Timetables & e-Certificates",
      summary:
        "Check G.C.E. A/L, O/L, and Grade 5 Scholarship results online, download admission cards, and request certified e-Certificates.",
      articleBody: [
        "The Department of Examinations of Sri Lanka provides online verification for G.C.E. Advanced Level (A/L), Ordinary Level (O/L), and Grade 5 Scholarship results.",
        "Candidates can also download examination calendars and request certified online e-Certificates via doenets.lk or call hotline 1911.",
      ],
    },
    si: {
      title: "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව — විභාග ප්‍රතිඵල, කාලසටහන් සහ e-සහතික",
      summary:
        "අ.පො.ස. උසස් පෙළ (A/L), සාමාන්‍ය පෙළ (O/L) සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාග ප්‍රතිඵල පරීක්ෂා කිරීම සහ මාර්ගගත සහතිකපත් අයදුම් කිරීම.",
      articleBody: [
        "ශ්‍රී ලංකා විභාග දෙපාර්තමේන්තුව මගින් පවත්වනු ලබන සියලුම ජාතික විභාගවල ප්‍රතිඵල සහ විභාග කාලසටහන් doenets.lk වෙබ් අඩවියෙන් ලබා ගත හැක.",
        "මාර්ගගත විභාග සහතිකපත් (e-Certificates) අයදුම් කිරීමටත් හැකියාව ඇත. ක්ෂණික ඇමතුම් අංකය: 1911.",
      ],
    },
    ta: {
      title: "இலங்கை பரீட்சைத் திணைக்களம் — பரீட்சை பெறுபேறுகள் & e-சான்றிதழ்கள்",
      summary:
        "க.பொ.த உயர்தர (A/L), சாதாரண தர (O/L) மற்றும் தரம் 5 புலமைப்பரிசில் பரீட்சை பெறுபேறுகள் மற்றும் இணையவழி சான்றிதழ்களைப் பெறுங்கள்.",
      articleBody: [
        "இலங்கை பரீட்சைத் திணைக்களத்தினால் நடத்தப்படும் தேசிய பரீட்சைகளின் பெறுபேறுகள் மற்றும் அட்டவணைகளை doenets.lk தளத்தில் பார்வையிடலாம்.",
        "இணையவழி சான்றிதழ்களுக்கு (e-Certificates) விண்ணப்பிக்கவும் முடியும். அவசர இலக்கம்: 1911.",
      ],
    },
  },
  {
    id: "gov-gazette",
    category: "jobs_gazette",
    source: "documents.gov.lk",
    url: "https://documents.gov.lk",
    en: {
      title: "Weekly Sri Lanka Government Gazette — Public Service Vacancies & Exam Notices",
      summary:
        "Download every Friday's official Government Gazette containing public sector job vacancies, open competitive exams, and specimen forms.",
      articleBody: [
        "The Department of Government Printing publishes the official Gazette of the Democratic Socialist Republic of Sri Lanka every Friday.",
        "Check Part I (Section IIA) for government job vacancies, open competitive examination notices, and official application closing dates.",
      ],
    },
    si: {
      title: "ශ්‍රී ලංකා රජයේ ගැසට් පත්‍රය — සතිපතා රාජ්‍ය සේවා පුරප්පාඩු සහ තරග විභාග",
      summary:
        "සෑම සිකුරාදා දිනකම නිකුත් වන නිල රජයේ ගැසට් පත්‍රය, රාජ්‍ය සේවා රැකියා පුරප්පාඩු සහ තරග විභාග අයදුම්පත් බාගත කර ගන්න.",
      articleBody: [
        "රජයේ මුද්‍රණ දෙපාර්තමේන්තුව මගින් සෑම සිකුරාදා දිනකම සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් නිල ගැසට් පත්‍රය නිකුත් කරනු ලැබේ.",
        "රජයේ රැකියා පුරප්පාඩු සහ විභාග නිවේදන සඳහා ගැසට් පත්‍රයේ I වැනි කොටසේ (IIA) ඡේදය පරීක්ෂා කරන්න.",
      ],
    },
    ta: {
      title: "இலங்கை அரசாங்க வர்த்தமானி — வாராந்த அரச தொழில் வெற்றிடங்கள்",
      summary:
        "வெள்ளிக்கிழமைதோறும் வெளியிடப்படும் அரசாங்க வர்த்தமானி, அரச தொழில் வெற்றிடங்கள் மற்றும் போட்டிப் பரீட்சை அறிவிப்புகளைப் பதிவிறக்கவும்.",
      articleBody: [
        "அரசாங்க அச்சுத் திணைக்களம் ஒவ்வொரு வெள்ளிக்கிழமையும் தமிழ், சிங்களம் மற்றும் ஆங்கில மொழிகளில் அரசாங்க வர்த்தமானியை வெளியிடுகிறது.",
        "அரச வேலைவாய்ப்பு மற்றும் பரீட்சை அறிவிப்புகளுக்கு வர்த்தமானியின் பகுதி I (பிரிவு IIA) ஐப் பார்க்கவும்.",
      ],
    },
  },
  {
    id: "gov-ntmi-dmt",
    category: "transport",
    source: "ntmi.lk",
    url: "https://ntmi.lk",
    relatedServiceSlug: "driving-license-renewal",
    en: {
      title: "Driving License Medical Appointment (NTMI) & DMT Online Booking",
      summary:
        "Book your mandatory National Transport Medical Institute (NTMI) fitness exam online prior to new license issuance or renewal.",
      articleBody: [
        "Applicants for a new driving license or renewal must obtain a medical fitness certificate from the National Transport Medical Institute (NTMI).",
        "Booking an appointment online via ntmi.lk avoids queues at Nugegoda, Werahera, and district branches. Hotline: 225.",
      ],
    },
    si: {
      title: "රියදුරු බලපත්‍ර වෛද්‍ය සහතික (NTMI) සහ DMT මාර්ගගත දින වෙන් කිරීම",
      summary:
        "නව රියදුරු බලපත්‍රයක් ලබා ගැනීමට හෝ අලුත් කිරීමට අවශ්‍ය NTMI වෛද්‍ය පරීක්ෂණය සඳහා කලින් දිනයක් වෙන් කර ගන්න.",
      articleBody: [
        "රියදුරු බලපත්‍ර අයදුම් කිරීමට සහ අලුත් කිරීමට ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයේ (NTMI) වෛද්‍ය යෝග්‍යතා සහතිකය අනිවාර්ය වේ.",
        "ntmi.lk හරහා කලින් දිනයක් වෙන් කර ගැනීමෙන් පෝලිම් වලින් තොරව සේවාව ලබා ගත හැක. ක්ෂණික ඇමතුම්: 225.",
      ],
    },
    ta: {
      title: "சாரதி அனுமதிப்பத்திர மருத்துவச் சான்றிதழ் (NTMI) நேர ஒதுக்கீடு",
      summary:
        "புதிய சாரதி அனுமதிப்பத்திரம் பெற அல்லது புதுப்பிக்க தேசிய போக்குவரத்து மருத்துவ நிறுவனத்தின் (NTMI) மருத்துவப் பரிசோதனைக்கு நேரத்தை ஒதுக்குங்கள்.",
      articleBody: [
        "சாரதி அனுமதிப்பத்திரத்திற்கு விண்ணப்பிக்கவும் புதுப்பிக்கவும் NTMI மருத்துவத் தகுதிச் சான்றிதழ் கட்டாயமாகும்.",
        "ntmi.lk மூலம் முன்கூட்டியே நேரத்தை ஒதுக்கி வரிசைகளைத் தவிர்க்கலாம். அவசர இலக்கம்: 225.",
      ],
    },
  },
  {
    id: "gov-revenue-license",
    category: "transport",
    source: "motortraffic.wp.gov.lk",
    url: "https://wp.gov.lk",
    relatedServiceSlug: "vehicle-revenue-license",
    en: {
      title: "Online Vehicle Revenue License Renewal (e-Revenue License) Across All Provinces",
      summary:
        "Renew your car, motorcycle, or three-wheeler revenue license online using your valid VET emission certificate and insurance policy.",
      articleBody: [
        "Vehicle owners in Western, Central, Southern, North Western, and all other provinces can renew their annual Vehicle Revenue License online.",
        "Ensure your Vehicle Emission Test (VET) certificate and third-party/comprehensive insurance are active in the database before applying.",
      ],
    },
    si: {
      title: "වාහන ආදායම් බලපත්‍රය (e-Revenue License) මාර්ගගතව අලුත් කිරීම",
      summary:
        "වලංගු දුම් සහතිකය (VET) සහ රක්ෂණ සහතිකය ඇත්නම් සියලුම පළාත් සඳහා වාහන ආදායම් බලපත්‍රය මාර්ගගතව අලුත් කර ගන්න.",
      articleBody: [
        "බස්නාහිර, වයඹ, මධ්‍යම, දකුණු ඇතුළු සියලුම පළාත්වල වාහන හිමියන්ට වාර්ෂික ආදායම් බලපත්‍රය මාර්ගගතව (Online) අලුත් කර ගත හැක.",
        "අයදුම් කිරීමට පෙර ඔබගේ වාහන දුම් පරීක්ෂණ සහතිකය (VET) සහ රක්ෂණ ආවරණය යාවත්කාලීන වී ඇති බව තහවුරු කර ගන්න.",
      ],
    },
    ta: {
      title: "வாகன வருமான அனுமதிப்பத்திரம் (e-Revenue License) இணையவழி புதுப்பித்தல்",
      summary:
        "செல்லுபடியாகும் புகைப் பரிசோதனைச் சான்றிதழ் (VET) மற்றும் காப்புறுதியுடன் அனைத்து மாகாணங்களிலும் வாகன வருமான அனுமதிப்பத்திரத்தைப் புதுப்பிக்கவும்.",
      articleBody: [
        "மேல், வடமேல், மத்திய, தென் உள்ளிட்ட அனைத்து மாகாண வாகன உரிமையாளர்களும் வருமான அனுமதிப்பத்திரத்தை இணையவழியில் புதுப்பிக்க முடியும்.",
        "விண்ணப்பிப்பதற்கு முன் VET சான்றிதழ் மற்றும் காப்புறுதி புதுப்பிக்கப்பட்டுள்ளதா என்பதை உறுதிப்படுத்தவும்.",
      ],
    },
  },
  {
    id: "gov-police-clearance",
    category: "identity",
    source: "police.lk",
    url: "https://police.lk",
    relatedServiceSlug: "police-clearance",
    en: {
      title: "Online Police Clearance Certificate Application — Sri Lanka Police",
      summary:
        "Apply online for local employment or foreign visa Police Clearance Certificates and track your OIC verification status.",
      articleBody: [
        "Sri Lanka Police accepts online applications for Police Clearance Certificates required for overseas migration, employment, and visas.",
        "Upload clear scans of your NIC, birth certificate, and passport (for overseas requests) via the official police.lk clearance portal.",
      ],
    },
    si: {
      title: "පොලිස් නිෂ්කාශන වාර්තාව (Police Clearance) මාර්ගගතව අයදුම් කිරීම",
      summary:
        "විදේශ ගමන්, රැකියා සහ වීසා අවශ්‍යතා සඳහා පොලිස් නිෂ්කාශන වාර්තාව මාර්ගගතව අයදුම් කර තත්ත්වය පරීක්ෂා කරන්න.",
      articleBody: [
        "විදේශ රැකියා, සංක්‍රමණ සහ වීසා කටයුතු සඳහා අවශ්‍ය පොලිස් නිෂ්කාශන වාර්තා police.lk වෙබ් අඩවිය හරහා මාර්ගගතව අයදුම් කළ හැක.",
        "හැඳුනුම්පත, උප්පැන්න සහතිකය සහ විදේශ ගමන් බලපත්‍රයේ පැහැදිලි පිටපත් උඩුගත (Upload) කළ යුතුය.",
      ],
    },
    ta: {
      title: "பொலிஸ் நற்சான்றிதழ் (Police Clearance) இணையவழி விண்ணப்பம்",
      summary:
        "வெளிநாட்டு வேலைவாய்ப்பு, குடியேற்றம் மற்றும் விசா தேவைகளுக்கான பொலிஸ் நற்சான்றிதழை இணையவழியில் விண்ணப்பித்து நிலையை அறியவும்.",
      articleBody: [
        "வெளிநாட்டு வேலைவாய்ப்பு மற்றும் விசா தேவைகளுக்கான பொலிஸ் நற்சான்றிதழ்களை police.lk தளம் மூலம் இணையவழியில் விண்ணப்பிக்கலாம்.",
        "தேசிய அடையாள அட்டை, பிறப்புச் சான்றிதழ் மற்றும் கடவுச்சீட்டு பிரதிகளைப் பதிவேற்ற வேண்டும்.",
      ],
    },
  },
  {
    id: "gov-rgd-certificates",
    category: "identity",
    source: "rgd.gov.lk",
    url: "https://rgd.gov.lk",
    relatedServiceSlug: "birth-certificate-copy",
    en: {
      title: "Online Birth, Marriage & Death Certificate Copies — Registrar General's Department",
      summary:
        "Request certified copies of digitized Birth, Marriage, and Death certificates online for courier delivery or Divisional Secretariat pickup.",
      articleBody: [
        "The Registrar General's Department enables Sri Lankan citizens to apply online for certified copies of Birth, Marriage, and Death certificates.",
        "Certificates registered in the e-Population Register can be collected at any Divisional Secretariat or delivered via Sri Lanka Post Speed Post.",
      ],
    },
    si: {
      title: "උප්පැන්න, විවාහ සහ මරණ සහතික පිටපත් මාර්ගගතව ලබා ගැනීම",
      summary:
        "පරිගණකගත කර ඇති උප්පැන්න, විවාහ සහ මරණ සහතිකවල සහතික කළ පිටපත් මාර්ගගතව ඇණවුම් කර තැපෑලෙන් හෝ ප්‍රාදේශීය ලේකම් කාර්යාලයෙන් ලබා ගන්න.",
      articleBody: [
        "රෙජිස්ට්‍රාර් ජනරාල් දෙපාර්තමේන්තුව (rgd.gov.lk) හරහා උප්පැන්න, විවාහ සහ මරණ සහතික පිටපත් මාර්ගගතව අයදුම් කළ හැක.",
        "ඕනෑම ප්‍රාදේශීය ලේකම් කාර්යාලයකින් හෝ ශ්‍රී ලංකා තැපැල් ස්පීඩ් පෝස්ට් (Speed Post) මගින් නිවසටම ගෙන්වා ගත හැක.",
      ],
    },
    ta: {
      title: "பிறப்பு, திருமண மற்றும் இறப்புச் சான்றிதழ் பிரதிகளை இணையவழியில் பெறுதல்",
      summary:
        "கணினிமயமாக்கப்பட்ட பிறப்பு, திருமண மற்றும் இறப்புச் சான்றிதழ்களின் சான்றளிக்கப்பட்ட பிரதிகளை இணையவழியில் விண்ணப்பித்துப் பெறுங்கள்.",
      articleBody: [
        "பதிவாளர் நாயகம் திணைக்களம் (rgd.gov.lk) மூலம் பிறப்பு, திருமண மற்றும் இறப்புச் சான்றிதழ் பிரதிகளை இணையவழியில் கோரலாம்.",
        "எந்தவொரு பிரதேச செயலகத்திலும் அல்லது இலங்கை தபால் Speed Post மூலமும் பெற்றுக்கொள்ளலாம்.",
      ],
    },
  },
  {
    id: "gov-aswesuma",
    category: "welfare_finance",
    source: "wbb.gov.lk",
    url: "https://wbb.gov.lk",
    relatedServiceSlug: "aswesuma-welfare",
    en: {
      title: "Aswesuma Welfare Benefit Status, Appeals & Beneficiary Portal",
      summary:
        "Verify Aswesuma welfare allowance eligibility, household payment status, and appeal updates online through the Welfare Benefits Board.",
      articleBody: [
        "Citizens can check their Aswesuma household selection status and monthly allowance category directly on the Welfare Benefits Board portal.",
        "Enter your Household Reference Number or NIC on wbb.gov.lk or call hotline 1924 for assistance.",
      ],
    },
    si: {
      title: "අස්වැසුම සුබසාධන ප්‍රතිලාභ තත්ත්වය සහ අභියාචනා පරීක්ෂා කිරීම",
      summary:
        "අස්වැසුම සුබසාධන දීමනා සුදුසුකම්, ගෙවීම් තත්ත්වය සහ අභියාචනා යාවත්කාලීන කිරීම් සුබසාධක ප්‍රතිලාභ මණ්ඩල වෙබ් අඩවියෙන් පරීක්ෂා කරන්න.",
      articleBody: [
        "සුබසාධක ප්‍රතිලාභ මණ්ඩලයේ (wbb.gov.lk) නිල වෙබ් අඩවියට පිවිස ඔබගේ ගෘහ ඒකක අංකය හෝ හැඳුනුම්පත් අංකය ඇතුළත් කර අස්වැසුම තත්ත්වය පරීක්ෂා කළ හැක.",
        "වැඩි විස්තර සඳහා 1924 ක්ෂණික ඇමතුම් අංකය අමතන්න.",
      ],
    },
    ta: {
      title: "அஸ்வெசும நலன்புரி கொடுப்பனவு நிலை & பயனாளர் தளம்",
      summary:
        "அஸ்வெசும நலன்புரி கொடுப்பனவு தகுதி, கொடுப்பனவு நிலை மற்றும் மேல்முறையீட்டு விவரங்களை நலன்புரி நன்மைகள் சபை தளத்தில் சரிபார்க்கவும்.",
      articleBody: [
        "நலன்புரி நன்மைகள் சபையின் (wbb.gov.lk) இணையதளத்தில் உங்கள் குடும்பக் குறிப்பு இலக்கம் அல்லது அடையாள அட்டை இலக்கத்தை உள்ளிட்டு அஸ்வெசும நிலையை அறியலாம்.",
        "மேலதிக விவரங்களுக்கு 1924 என்ற அவசர இலக்கத்தை அழைக்கவும்.",
      ],
    },
  },
  {
    id: "gov-epf-etf",
    category: "welfare_finance",
    source: "epf.lk",
    url: "https://epf.lk",
    relatedServiceSlug: "epf-etf-refund",
    en: {
      title: "EPF & ETF Member Balance Inquiry & Online Claim Guidelines",
      summary:
        "Register for EPF e-Statement access via Central Bank of Sri Lanka and verify ETF member contributions online.",
      articleBody: [
        "Private and semi-government sector employees can view their Employees' Provident Fund (EPF) balances online after completing one-time member registration at epf.lk.",
        "Employees' Trust Fund (ETF) balances can also be checked via the ETF Board portal (etfb.lk) using your NIC and member number.",
      ],
    },
    si: {
      title: "EPF සහ ETF සාමාජික ශේෂය පරීක්ෂා කිරීම සහ මාර්ගගත ප්‍රකාශන",
      summary:
        "ශ්‍රී ලංකා මහ බැංකුවේ EPF වෙබ් අඩවිය හරහා ඔබගේ අර්ථසාධක අරමුදල් ශේෂය සහ ETF දායක මුදල් මාර්ගගතව පරීක්ෂා කරන්න.",
      articleBody: [
        "පෞද්ගලික සහ අර්ධ රාජ්‍ය අංශයේ සේවකයින්ට epf.lk වෙබ් අඩවියේ ලියාපදිංචි වීමෙන් තම EPF ගිණුම් ශේෂය මාර්ගගතව පරීක්ෂා කළ හැක.",
        "ETF ශේෂය පරීක්ෂා කිරීම සඳහා සේවා නියුක්තයන්ගේ භාර අරමුදල් මණ්ඩලයේ (etfb.lk) වෙබ් අඩවිය භාවිතා කළ හැක.",
      ],
    },
    ta: {
      title: "EPF & ETF உறுப்பினர் கணக்கு மீதி சரிபார்ப்பு",
      summary:
        "இலங்கை மத்திய வங்கியின் EPF தளம் மூலம் உங்கள் வருங்கால வைப்பு நிதி மீதி மற்றும் ETF பங்களிப்புகளை இணையவழியில் சரிபார்க்கவும்.",
      articleBody: [
        "தனியார் மற்றும் பகுதி அரச துறை ஊழியர்கள் epf.lk தளத்தில் பதிவுசெய்து தங்கள் EPF கணக்கு மீதியை இணையவழியில் பார்வையிடலாம்.",
        "ETF கணக்கு மீதியை etfb.lk தளம் மூலம் சரிபார்க்க முடியும்.",
      ],
    },
  },
  {
    id: "gov-news-lk",
    category: "notices",
    source: "news.lk",
    url: "https://news.lk",
    en: {
      title: "Department of Government Information — Official Cabinet & State Releases",
      summary:
        "Official daily government news releases, weekly Cabinet decisions, and ministry media statements in English, Sinhala, and Tamil.",
      articleBody: [
        "The Department of Government Information publishes verified daily news bulletins, weekly Cabinet decisions, and official state announcements via news.lk.",
        "Tap the button below to browse the latest official releases directly on the Government Information portal.",
      ],
    },
    si: {
      title: "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව — කැබිනට් තීරණ සහ නිල රාජ්‍ය නිවේදන",
      summary:
        "අමාත්‍ය මණ්ඩල තීරණ, ජනාධිපති මාධ්‍ය නිවේදන, සහ අමාත්‍යාංශ නිල නිවේදන සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂා ත්‍රිත්වයෙන්ම ලබා ගන්න.",
      articleBody: [
        "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව විසින් සතිපතා කැබිනට් තීරණ සහ දෛනික නිල රාජ්‍ය ප්‍රවෘත්ති news.lk වෙබ් අඩවිය හරහා ප්‍රකාශයට පත් කරනු ලැබේ.",
        "පහත බොත්තම ඔබා නිල පුවත් වෙබ් අඩවියට පිවිස නවතම නිවේදන කියවන්න.",
      ],
    },
    ta: {
      title: "அரசாங்க தகவல் திணைக்களம் — அமைச்சரவை முடிவுகள் & அரச அறிவிப்புகள்",
      summary:
        "அமைச்சரவை முடிவுகள், ஜனாதிபதி ஊடக அறிக்கைகள் மற்றும் அமைச்சு அறிவிப்புகளை தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் பார்வையிடவும்.",
      articleBody: [
        "அரசாங்க தகவல் திணைக்களம் வாராந்த அமைச்சரவை முடிவுகள் மற்றும் தினசரி அரசாங்க செய்திகளை news.lk தளத்தில் வெளியிடுகிறது.",
        "கீழே உள்ள பொத்தானை அழுத்தி உத்தியோகபூர்வ செய்தித் தளத்திற்குச் செல்லவும்.",
      ],
    },
  },
  {
    id: "gov-gic-1919",
    category: "notices",
    source: "gic.gov.lk",
    url: "https://gic.gov.lk",
    en: {
      title: "1919 Government Information Center (GIC) — Citizen Helpdesk & Service Directory",
      summary:
        "Access verified details for over 1,500 Sri Lankan government services or call 1919 from any network in Sinhala, Tamil, or English.",
      articleBody: [
        "The Government Information Center (GIC 1919) provides accurate procedural information, application forms, and department contacts across all ministries.",
        "Operating daily from 8:00 AM to 8:00 PM in Sinhala, Tamil, and English.",
      ],
    },
    si: {
      title: "1919 රාජ්‍ය තොරතුරු කේන්ද්‍රය (GIC) — පුරවැසි සහය සේවාව",
      summary:
        "රාජ්‍ය ආයතන 1,500කට අධික සේවාවන් පිළිබඳ නිවැරදි තොරතුරු සඳහා 1919 අමතන්න හෝ gic.gov.lk වෙත පිවිසෙන්න.",
      articleBody: [
        "රාජ්‍ය තොරතුරු කේන්ද්‍රය (1919) මගින් සියලුම රජයේ දෙපාර්තමේන්තු වල සේවා ක්‍රියාපටිපාටි, අයදුම්පත් සහ දුරකථන අංක ලබා ගත හැක.",
        "දිනපතා පෙ.ව. 8.00 සිට ප.ව. 8.00 දක්වා සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් සේවාව ක්‍රියාත්මක වේ.",
      ],
    },
    ta: {
      title: "1919 அரசாங்க தகவல் நிலையம் (GIC) — குடிமக்கள் உதவி சேவை",
      summary:
        "1,500 க்கும் மேற்பட்ட அரச சேவைகள் குறித்த சரியான தகவல்களுக்கு 1919 ஐ அழைக்கவும் அல்லது gic.gov.lk தளத்தைப் பார்வையிடவும்.",
      articleBody: [
        "அரசாங்க தகவல் நிலையம் (1919) அனைத்து அமைச்சுக்கள் மற்றும் திணைக்களங்களின் சேவை நடைமுறைகள் மற்றும் தொடர்பு விவரங்களை வழங்குகிறது.",
        "தினமும் காலை 8.00 மணி முதல் இரவு 8.00 மணி வரை தமிழ், சிங்களம் மற்றும் ஆங்கில மொழிகளில் செயற்படுகிறது.",
      ],
    },
  },
];

const COPY: Record<
  Language,
  {
    title: string;
    subtitle: string;
    aiBadge: string;
    verifiedGov: string;
    liveTag: string;
    readMore: string;
    visitArticleCta: string;
    openChecklistCta: string;
    loadMore: string;
    showingCount: string;
    close: string;
    emptyCategory: string;
    categories: Record<"all" | NewsCategory, string>;
  }
> = {
  en: {
    title: "Sri Lanka State News & Citizen Service Updates",
    subtitle:
      "Latest state news headlines plus essential public service notices, online portals, and direct document checklists.",
    aiBadge: "State News & Verified .gov.lk Bulletins",
    verifiedGov: "Verified Official Source",
    liveTag: "State News",
    readMore: "Read details",
    visitArticleCta: "Open Official Website",
    openChecklistCta: "Open Document Checklist",
    loadMore: "Show More",
    showingCount: "Showing",
    close: "Close",
    emptyCategory: "No notices in this category right now. Select All.",
    categories: {
      all: "All",
      live_news: "Latest State News",
      identity: "NIC, Passport & Certificates",
      transport: "Driving & Vehicles",
      exams: "Exams & Education",
      jobs_gazette: "Jobs & Gazette",
      welfare_finance: "Aswesuma, EPF & ETF",
      notices: "State Notices",
    },
  },
  si: {
    title: "නිල රාජ්‍ය පුවත් සහ පුරවැසි සේවා යාවත්කාලීන",
    subtitle:
      "අලුත්ම රාජ්‍ය පුවත් සමඟ පාස්පෝට්, හැඳුනුම්පත්, රියදුරු බලපත්‍ර, විභාග, ගැසට් සහ අස්වැසුම නිල නිවේදන එක තැනකින්.",
    aiBadge: "රාජ්‍ය පුවත් සහ තහවුරු කළ .gov.lk නිවේදන",
    verifiedGov: "නිල රාජ්‍ය මූලාශ්‍රය",
    liveTag: "අලුත් පුවත්",
    readMore: "විස්තර බලන්න",
    visitArticleCta: "නිල වෙබ් අඩවියට පිවිසෙන්න",
    openChecklistCta: "ලේඛන ලැයිස්තුව බලන්න",
    loadMore: "තවත් පෙන්වන්න",
    showingCount: "පෙන්වන ගණන",
    close: "වසන්න",
    emptyCategory: "මෙම අංශය සඳහා නිවේදන දැනට නොමැත. 'සියල්ල' බලන්න.",
    categories: {
      all: "සියල්ල",
      live_news: "අලුත්ම රාජ්‍ය පුවත්",
      identity: "හැඳුනුම්පත්, පාස්පෝට් හා සහතික",
      transport: "රියදුරු බලපත්‍ර හා වාහන",
      exams: "විභාග හා අධ්‍යාපන",
      jobs_gazette: "රැකියා හා ගැසට්",
      welfare_finance: "අස්වැසුම, EPF සහ ETF",
      notices: "රාජ්‍ය නිවේදන",
    },
  },
  ta: {
    title: "அரசாங்க செய்திகள் & குடிமக்கள் சேவை புதுப்பிப்புகள்",
    subtitle:
      "புதிய அரச செய்திகள் மற்றும் கடவுச்சீட்டு, அடையாள அட்டை, சாரதி அனுமதிப்பத்திரம், பரீட்சை, வர்த்தமானி அறிவிப்புகள்.",
    aiBadge: "அரச செய்திகள் & .gov.lk அறிவிப்புகள்",
    verifiedGov: "உத்தியோகபூர்வ அரசு மூலம்",
    liveTag: "புதிய செய்தி",
    readMore: "விவரங்களைப் பார்க்க",
    visitArticleCta: "அதிகாரப்பூர்வ தளத்திற்குச் செல்ல",
    openChecklistCta: "ஆவணப் பட்டியலைப் பார்க்க",
    loadMore: "மேலும் காட்டு",
    showingCount: "காட்டப்படுபவை",
    close: "மூடு",
    emptyCategory: "இந்தப் பிரிவில் தற்போது அறிவிப்புகள் இல்லை.",
    categories: {
      all: "அனைத்தும்",
      live_news: "புதிய அரச செய்திகள்",
      identity: "அடையாள அட்டை & கடவுச்சீட்டு",
      transport: "சாரதி & வாகன சேவைகள்",
      exams: "பரீட்சை & கல்வி",
      jobs_gazette: "வேலைவாய்ப்பு & வர்த்தமானி",
      welfare_finance: "அஸ்வெசும, EPF & ETF",
      notices: "அரச அறிவிப்புகள்",
    },
  },
};

export function GovNewsSection({
  language,
  onSelectServiceSlug,
}: GovNewsSectionProps) {
  const [category, setCategory] = useState<"all" | NewsCategory>("all");
  const [visibleCount, setVisibleCount] = useState(6);
  const [selectedNewsId, setSelectedNewsId] = useState<string | null>(null);
  const [mounted, setMounted] = useState(false);
  const [liveFeedItems, setLiveFeedItems] = useState<OfficialBulletin[]>([]);

  const t = COPY[language] || COPY.en;

  useEffect(() => {
    setMounted(true);
  }, []);

  useEffect(() => {
    let active = true;
    const loadOnce = async () => {
      try {
        const res = await fetch("/api/gov-news");
        if (!res.ok) return;
        const data = (await res.json()) as { articles?: LiveApiArticle[] };
        if (!active || !Array.isArray(data.articles)) return;

        const mapped: OfficialBulletin[] = data.articles
          .slice(0, 6)
          .map((art, idx) => ({
            id: art.id || `live-${idx}`,
            category: "live_news",
            source: art.source || "Sri Lanka State News",
            url: art.url,
            publishedDate: art.publishedAt,
            isLive: true,
            en: {
              title: art.title.en,
              summary: art.summary.en,
              articleBody: [art.summary.en],
            },
            si: {
              title: art.title.si,
              summary: art.summary.si,
              articleBody: [art.summary.si],
            },
            ta: {
              title: art.title.ta,
              summary: art.summary.ta,
              articleBody: [art.summary.ta],
            },
          }));

        setLiveFeedItems(mapped);
      } catch {
        // Fallback silently to curated official bulletins
      }
    };

    void loadOnce();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!selectedNewsId) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedNewsId(null);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedNewsId]);

  useEffect(() => {
    setVisibleCount(6);
  }, [category]);

  const activeList = useMemo(() => {
    const combined = [...liveFeedItems, ...OFFICIAL_BULLETINS];
    return combined.map((item) => {
      const localized = item[language] || item.en;
      return {
        id: item.id,
        category: item.category,
        source: item.source,
        url: item.url,
        relatedServiceSlug: item.relatedServiceSlug,
        publishedDate: item.publishedDate,
        isLive: item.isLive,
        title: localized.title,
        summary: localized.summary,
        articleBody: localized.articleBody,
      };
    });
  }, [language, liveFeedItems]);

  const categoryCounts = useMemo(() => {
    const counts: Record<"all" | NewsCategory, number> = {
      all: activeList.length,
      live_news: 0,
      identity: 0,
      transport: 0,
      exams: 0,
      jobs_gazette: 0,
      welfare_finance: 0,
      notices: 0,
    };
    for (const item of activeList) {
      counts[item.category] += 1;
    }
    return counts;
  }, [activeList]);

  const filtered =
    category === "all"
      ? activeList
      : activeList.filter((i) => i.category === category);

  const displayedItems = filtered.slice(0, visibleCount);
  const hasMore = visibleCount < filtered.length;

  const selectedNews =
    activeList.find((i) => i.id === selectedNewsId) || null;

  const categoryKeys: Array<"all" | NewsCategory> = [
    "all",
    ...(liveFeedItems.length > 0 ? (["live_news"] as const) : []),
    "identity",
    "transport",
    "exams",
    "jobs_gazette",
    "welfare_finance",
    "notices",
  ];

  const readerOverlay =
    selectedNews && mounted
      ? createPortal(
          <div
            className="fixed inset-0 z-[100] flex items-end justify-center sm:items-center sm:p-6 bg-stone-900/20 backdrop-blur-[2px]"
            onClick={() => setSelectedNewsId(null)}
          >
            <div
              role="dialog"
              aria-modal="true"
              className="flex max-h-[86dvh] sm:max-h-[85vh] w-full sm:max-w-2xl flex-col overflow-hidden rounded-t-3xl sm:rounded-3xl border border-stone-200/90 bg-white shadow-[0_24px_60px_-15px_rgba(15,23,42,0.22)] dark:border-slate-700/80 dark:bg-[#131A2A]"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex justify-center pt-3 pb-1 sm:hidden">
                <span className="h-1.5 w-11 rounded-full bg-stone-300 dark:bg-slate-600" />
              </div>

              <div className="border-b border-stone-100 px-5 pt-3 pb-4 sm:px-7 sm:pt-6 sm:pb-5 dark:border-slate-800">
                <div className="flex items-center justify-between gap-3">
                  <span className="rounded-full bg-rose-50 px-3 py-1 text-xs font-bold text-[#8D153A] dark:bg-amber-400/15 dark:text-amber-300">
                    {t.categories[selectedNews.category] ||
                      selectedNews.category}
                  </span>

                  <button
                    type="button"
                    onClick={() => setSelectedNewsId(null)}
                    aria-label={t.close}
                    className="rounded-full bg-stone-100 p-2 text-slate-600 transition hover:bg-stone-200 hover:text-slate-900 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <h3 className="mt-3 text-base sm:text-xl font-extrabold leading-snug text-slate-900 dark:text-white">
                  {selectedNews.title}
                </h3>

                <div className="mt-2.5 flex flex-wrap items-center gap-2">
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                    <ShieldCheck className="h-3.5 w-3.5 text-emerald-600 dark:text-emerald-400" />
                    <span>
                      {t.verifiedGov} — <strong>{selectedNews.source}</strong>
                    </span>
                  </span>

                  {selectedNews.publishedDate && (
                    <span className="inline-flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <Clock className="h-3.5 w-3.5" />
                      {new Date(selectedNews.publishedDate).toLocaleDateString()}
                    </span>
                  )}
                </div>
              </div>

              <div className="flex-1 overflow-y-auto px-5 py-4 sm:px-7 sm:py-5 space-y-5">
                <div className="space-y-3.5 text-sm leading-relaxed text-slate-700 dark:text-slate-200 sm:text-[15px]">
                  {selectedNews.articleBody.map((paragraph, index) => (
                    <p key={index} className="leading-7">
                      {paragraph}
                    </p>
                  ))}
                </div>

                <div className="rounded-2xl border border-stone-200/80 bg-stone-50/80 p-3.5 dark:border-slate-800 dark:bg-slate-900/60">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                    {selectedNews.source} — Official Link
                  </p>
                  <a
                    href={selectedNews.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-flex items-center gap-1.5 break-all text-xs font-bold text-[#8D153A] underline hover:text-[#B91C1C] dark:text-amber-300 sm:text-sm"
                  >
                    <span>{selectedNews.url}</span>
                    <ExternalLink className="h-3.5 w-3.5 shrink-0" />
                  </a>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2.5 border-t border-stone-100 bg-stone-50/70 px-5 py-3.5 sm:px-7 sm:py-4 dark:border-slate-800 dark:bg-slate-900/80">
                <button
                  type="button"
                  onClick={() => setSelectedNewsId(null)}
                  className="rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs font-bold text-slate-700 transition hover:bg-stone-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                >
                  {t.close}
                </button>

                <div className="flex flex-wrap items-center gap-2">
                  {selectedNews.relatedServiceSlug && onSelectServiceSlug && (
                    <button
                      type="button"
                      onClick={() => {
                        const slug = selectedNews.relatedServiceSlug!;
                        setSelectedNewsId(null);
                        onSelectServiceSlug(slug);
                      }}
                      className="inline-flex items-center gap-1.5 rounded-xl border border-[#8D153A]/30 bg-rose-50 px-4 py-2.5 text-xs font-bold text-[#8D153A] transition hover:bg-rose-100 dark:border-amber-400/30 dark:bg-amber-400/15 dark:text-amber-300"
                    >
                      <CheckSquare className="h-3.5 w-3.5" />
                      {t.openChecklistCta}
                    </button>
                  )}

                  <a
                    href={selectedNews.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-5 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95"
                  >
                    {t.visitArticleCta}
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              </div>
            </div>
          </div>,
          document.body
        )
      : null;

  return (
    <section className="space-y-5">
      <div className="rounded-2xl border border-slate-200/80 bg-white p-4 shadow-xs dark:border-slate-800 dark:bg-[#0F172A] sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-civic-maroon/10 px-3 py-1 text-xs font-bold text-civic-maroon dark:bg-amber-400/15 dark:text-amber-300">
            <Newspaper className="h-3.5 w-3.5" />
            {t.aiBadge}
          </span>
          <span className="inline-flex items-center gap-1 rounded-full bg-emerald-100 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300">
            <ShieldCheck className="h-3 w-3" />
            {t.verifiedGov}
          </span>
        </div>
        <h2 className="mt-2 text-lg font-bold tracking-tight text-slate-900 dark:text-slate-100 sm:text-2xl">
          {t.title}
        </h2>
        <p className="mt-1 text-xs text-slate-600 dark:text-slate-400 sm:text-sm">
          {t.subtitle}
        </p>
      </div>

      <div className="relative flex items-center gap-1.5 rounded-2xl border border-stone-200/80 bg-white p-2 shadow-xs dark:border-slate-800 dark:bg-[#0F172A]">
        <button
          type="button"
          aria-label="Scroll categories left"
          onClick={() => {
            const el = document.getElementById("gov-news-cat-bar");
            el?.scrollBy({ left: -220, behavior: "smooth" });
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-600 transition hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ‹
        </button>

        <div
          id="gov-news-cat-bar"
          className="flex flex-1 flex-nowrap items-center gap-2 overflow-x-auto scroll-smooth [scrollbar-width:none] [-ms-overflow-style:none] [&::-webkit-scrollbar]:hidden"
        >
          {categoryKeys.map((cat) => {
            const active = category === cat;
            const count = categoryCounts[cat];
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setCategory(cat)}
                className={`inline-flex shrink-0 items-center gap-1.5 whitespace-nowrap rounded-xl px-3.5 py-2 text-xs font-bold transition-all ${
                  active
                    ? "bg-gradient-to-r from-[#8D153A] to-[#B91C1C] text-white shadow-sm dark:from-amber-500 dark:to-amber-600 dark:text-slate-950"
                    : "bg-stone-100 text-slate-700 hover:bg-stone-200/80 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
                }`}
              >
                <span>{t.categories[cat]}</span>
                <span
                  className={`rounded-full px-1.5 py-0.5 text-[10px] font-extrabold ${
                    active
                      ? "bg-white/25 text-white dark:bg-slate-950/20 dark:text-slate-950"
                      : "bg-white text-slate-600 dark:bg-slate-900 dark:text-slate-400"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        <button
          type="button"
          aria-label="Scroll categories right"
          onClick={() => {
            const el = document.getElementById("gov-news-cat-bar");
            el?.scrollBy({ left: 220, behavior: "smooth" });
          }}
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-stone-100 text-slate-600 transition hover:bg-stone-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700"
        >
          ›
        </button>
      </div>

      {filtered.length === 0 ? (
        <div className="rounded-3xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
          {t.emptyCategory}
        </div>
      ) : (
        <>
          <div className="grid gap-4 md:grid-cols-2">
            {displayedItems.map((item) => {
              const isSelected = selectedNewsId === item.id;
              return (
                <article
                  key={item.id}
                  role="button"
                  tabIndex={0}
                  onClick={() => setSelectedNewsId(item.id)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" || e.key === " ") {
                      e.preventDefault();
                      setSelectedNewsId(item.id);
                    }
                  }}
                  className={`group cursor-pointer flex flex-col justify-between rounded-2xl border bg-white p-4 sm:p-5 transition-all duration-200 hover:-translate-y-0.5 dark:bg-[#131A2A] ${
                    isSelected
                      ? "border-[#8D153A] ring-2 ring-[#8D153A]/20 shadow-md dark:border-amber-400 dark:ring-amber-400/20"
                      : "border-stone-200/80 shadow-[0_4px_20px_-4px_rgba(15,23,42,0.06)] hover:border-[#8D153A]/40 dark:border-slate-800/90 dark:shadow-none dark:hover:border-amber-400/40"
                  }`}
                >
                  <div>
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                      <span className="rounded-full bg-rose-50 px-2.5 py-0.5 font-semibold text-civic-maroon dark:bg-slate-800 dark:text-amber-300">
                        {t.categories[item.category] || item.category}
                      </span>

                      {item.isLive && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2 py-0.5 text-[11px] font-bold text-sky-700 dark:bg-sky-950/60 dark:text-sky-300">
                          <Radio className="h-3 w-3" />
                          {t.liveTag}
                        </span>
                      )}
                    </div>
                    <h3 className="mt-3 text-base font-bold leading-snug text-slate-900 transition group-hover:text-[#8D153A] dark:text-white dark:group-hover:text-amber-300">
                      {item.title}
                    </h3>
                    <p className="mt-2 text-xs sm:text-sm leading-relaxed text-slate-600 dark:text-slate-300 line-clamp-3">
                      {item.summary}
                    </p>
                  </div>

                  <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3.5 dark:border-slate-800">
                    <span className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 dark:text-emerald-400">
                      <ShieldCheck className="h-3.5 w-3.5" />
                      {item.source}
                    </span>

                    <span className="inline-flex items-center gap-1 text-xs font-bold text-[#8D153A] transition-transform group-hover:translate-x-0.5 dark:text-amber-300">
                      {t.readMore}
                      <ArrowRight className="h-3.5 w-3.5" />
                    </span>
                  </div>
                </article>
              );
            })}
          </div>

          <div className="flex flex-col items-center justify-center gap-2.5 pt-3">
            <p className="text-xs text-slate-500 dark:text-slate-400">
              {t.showingCount} {displayedItems.length} / {filtered.length}
            </p>
            {hasMore && (
              <button
                type="button"
                onClick={() => setVisibleCount((prev) => prev + 6)}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8D153A] to-[#B91C1C] px-6 py-2.5 text-xs font-bold text-white shadow-sm transition hover:opacity-95 active:scale-95 dark:from-amber-500 dark:to-amber-600 dark:text-slate-950"
              >
                <ChevronDown className="h-4 w-4" />
                {t.loadMore} ({filtered.length - displayedItems.length}+)
              </button>
            )}
          </div>
        </>
      )}

      {readerOverlay}
    </section>
  );
}
