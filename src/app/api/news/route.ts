import { NextResponse } from "next/server";
import Groq from "groq-sdk";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

export type NewsCategory =
  | "exams"
  | "jobs_gazette"
  | "identity"
  | "transport"
  | "welfare_finance"
  | "notices";

export interface NewsItem {
  id: string;
  category: NewsCategory;
  title: string;
  summary: string;
  details: string;
  keyPoints: string[];
  date: string;
  source: string;
  url: string;
}

interface RawArticle {
  title: string;
  link: string;
  snippet: string;
  date: string;
  source: string;
}

const FALLBACK_NEWS: Record<string, NewsItem[]> = {
  en: [
    {
      id: "n-1",
      category: "exams",
      title: "G.C.E. A/L, O/L & Grade 5 Scholarship Exam Results & Online Verification",
      summary:
        "Department of Examinations provides online results checking, re-scrutiny applications, and certified result sheets via doenets.lk.",
      details:
        "Students and applicants can check official examination results, download admission cards, and apply for online certified copies of G.C.E. O/L and A/L certificates for local employment or foreign embassy attestation through the Department of Examinations official portal.",
      keyPoints: [
        "Visit doenets.lk or results.exams.gov.lk with your Index Number or NIC.",
        "Online certificate verification (e-Certificate) is valid for local and foreign institutions.",
        "For inquiries, contact the Department of Examinations hotline at 1911.",
      ],
      date: "2026-12-14",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-2",
      category: "jobs_gazette",
      title: "Weekly Sri Lanka Government Gazette — Public Service Vacancies & Interviews",
      summary:
        "Latest Friday Government Gazette containing public service recruitment notices, calling applications, and interview schedules.",
      details:
        "The Department of Government Printing publishes the weekly Gazette of the Democratic Socialist Republic of Sri Lanka every Friday. Part I (Section IIA) lists open and limited government job vacancies, exam notices, and interview call-ups across ministries and provincial councils.",
      keyPoints: [
        "Download Part I (Section IIA) in Sinhala, Tamil, or English from documents.gov.lk.",
        "Check Public Service Commission (psc.gov.lk) for ministry-level interview lists and cut-off marks.",
        "Submit applications via registered post or online portals before the closing date stated in each notice.",
      ],
      date: "2026-12-13",
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
    },
    {
      id: "n-3",
      category: "identity",
      title: "Online Passport Appointment & One-Day Service Guidelines — Immigration",
      summary:
        "Applicants must reserve an online appointment slot at immigration.gov.lk before visiting Battaramulla or regional offices.",
      details:
        "The Department of Immigration and Emigration requires prior online appointment booking for both Normal and One-Day (Urgent) passport services. Applicants must bring their original Birth Certificate, National Identity Card (NIC), and studio photo acknowledgement slip.",
      keyPoints: [
        "Book your date and time slot at immigration.gov.lk.",
        "Obtain an ICAO-standard photograph from an authorized studio (printed photo is not required; bring the studio receipt).",
        "One-Day Service fee is LKR 20,000; Normal Service fee is LKR 10,000.",
      ],
      date: "2026-12-12",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-4",
      category: "identity",
      title: "National Identity Card (NIC) One-Day & Normal Service — DRP",
      summary:
        "Department for Registration of Persons guidelines for first-time NIC, renewal, and lost NIC replacement.",
      details:
        "Citizens applying for a new NIC, name/address amendment, or replacement for a lost NIC must certify Form D.R.P/1,7,8 through their Grama Niladhari and Divisional Secretariat before visiting Battaramulla or provincial offices.",
      keyPoints: [
        "Bring original Birth Certificate and Grama Niladhari certified application.",
        "For lost NICs, a certified copy of the Police Complaint is mandatory.",
        "ICAO studio photograph receipt is required for biometric Smart NIC issuance.",
      ],
      date: "2026-12-10",
      source: "drp.gov.lk",
      url: "https://drp.gov.lk",
    },
    {
      id: "n-5",
      category: "transport",
      title: "Driving License Renewal & NTMI Medical Certificate Online Booking",
      summary:
        "Department of Motor Traffic (DMT) advises booking NTMI medical appointments in advance for Werahera and district offices.",
      details:
        "Drivers renewing or applying for a new driving license must obtain a medical fitness certificate from the National Transport Medical Institute (NTMI) prior to their DMT appointment.",
      keyPoints: [
        "Book your NTMI medical appointment online via ntmi.lk or eChannelling.",
        "Bring your existing Driving License, NIC, and NTMI Medical Certificate to DMT.",
        "Annual Vehicle Revenue Licenses can be renewed online at motortraffic.wp.gov.lk (Western Province) or relevant provincial portals.",
      ],
      date: "2026-12-08",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-6",
      category: "welfare_finance",
      title: "Aswesuma Welfare Benefits, EPF/ETF & Pension Digital Services",
      summary:
        "Check Aswesuma beneficiary payment status, EPF member balances, and annual pension life certificates online.",
      details:
        "The Welfare Benefits Board (wbb.gov.lk), Central Bank EPF Department (epf.lk), and Department of Pensions (pensions.gov.lk) provide online status verification and digital submission options for citizens.",
      keyPoints: [
        "Verify Aswesuma household status and appeals at wbb.gov.lk.",
        "Register for EPF SMS alerts and check member balances via epf.lk.",
        "Pensioners can submit annual life certificates through Divisional Secretariats or authorized banks.",
      ],
      date: "2026-12-05",
      source: "wbb.gov.lk",
      url: "https://wbb.gov.lk",
    },
    {
      id: "n-7",
      category: "notices",
      title: "Weather Advisories & Disaster Management Emergency Alerts — DMC / Met Dept",
      summary:
        "Official daily weather forecasts, heavy rainfall warnings, and landslide alerts issued for districts across Sri Lanka.",
      details:
        "The Department of Meteorology (meteo.gov.lk) and Disaster Management Centre (dmc.gov.lk) issue continuous advisories regarding monsoon conditions, wind speeds, and reservoir water levels.",
      keyPoints: [
        "Call 117 for 24/7 Disaster Management Centre emergency assistance.",
        "Check district-level weather and marine forecasts at meteo.gov.lk.",
      ],
      date: "2026-12-02",
      source: "meteo.gov.lk",
      url: "https://meteo.gov.lk",
    },
    {
      id: "n-8",
      category: "notices",
      title: "1919 Government Information Center — Public Service Directory & Circulars",
      summary:
        "Dial 1919 from any phone in Sri Lanka for verified public office hours, required documents, and latest government circulars.",
      details:
        "Operated by the Information and Communication Technology Agency (ICTA), 1919 provides trilingual assistance in Sinhala, Tamil, and English for over 1,500 government services.",
      keyPoints: [
        "Available daily from 8:00 AM to 8:00 PM in Sinhala, Tamil, and English.",
        "Browse official forms and department contacts at gic.gov.lk.",
      ],
      date: "2026-11-28",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
  si: [
    {
      id: "n-1",
      category: "exams",
      title: "අ.පො.ස. උ/පෙළ, සා/පෙළ සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාග ප්‍රතිඵල සහ මාර්ගගත සත්‍යාපනය",
      summary:
        "විභාග දෙපාර්තමේන්තුවේ doenets.lk නිල වෙබ් අඩවිය හරහා විභාග ප්‍රතිඵල, නැවත සමීක්ෂණ සහ සහතික කළ පිටපත් ලබාගත හැක.",
      details:
        "අ.පො.ස. සාමාන්‍ය පෙළ, උසස් පෙළ සහ 5 ශ්‍රේණිය ශිෂ්‍යත්ව විභාගවල නවතම ප්‍රතිඵල, ප්‍රවේශ පත්‍ර බාගත කිරීම සහ දේශීය හෝ විදේශීය රැකියා/අධ්‍යාපන කටයුතු සඳහා මාර්ගගත විභාග සහතික පත්‍ර (e-Certificate) අයදුම් කිරීම doenets.lk හරහා සිදු කළ හැක.",
      keyPoints: [
        "විභාග අංකය හෝ ජාතික හැඳුනුම්පත් අංකය භාවිතා කර doenets.lk වෙතින් ප්‍රතිඵල පරීක්ෂා කරන්න.",
        "විදේශ කටයුතු අමාත්‍යාංශය සඳහා මාර්ගගත e-Certificate සේවාව භාවිතා කළ හැක.",
        "විමසීම් සඳහා විභාග දෙපාර්තමේන්තුවේ 1911 ක්ෂණික ඇමතුම් අංකය අමතන්න.",
      ],
      date: "2026-12-14",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-2",
      category: "jobs_gazette",
      title: "සතිපතා ශ්‍රී ලංකා රජයේ ගැසට් නිවේදන — රාජ්‍ය සේවා පුරප්පාඩු සහ සම්මුඛ පරීක්ෂණ",
      summary:
        "රජයේ රැකියා අයදුම්පත් කැඳවීම්, සම්මුඛ පරීක්ෂණ දැනුම්දීම් සහ සතිපතා ගැසට් පත්‍ර documents.gov.lk වෙතින් ලබාගත හැක.",
      details:
        "රජයේ මුද්‍රණ දෙපාර්තමේන්තුව විසින් සෑම සිකුරාදා දිනකම නිකුත් කරනු ලබන ශ්‍රී ලංකා ප්‍රජාතාන්ත්‍රික සමාජවාදී ජනරජයේ ගැසට් පත්‍රයේ I වැනි කොටසේ (IIA ඡේදය) රජයේ අමාත්‍යාංශ සහ දෙපාර්තමේන්තු වල නව රැකියා පුරප්පාඩු, තරග විභාග සහ සම්මුඛ පරීක්ෂණ නිවේදන ඇතුළත් වේ.",
      keyPoints: [
        "documents.gov.lk වෙතින් සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් සතිපතා ගැසට් පත්‍රය බාගත කරන්න.",
        "රාජ්‍ය සේවා කොමිෂන් සභාවේ (psc.gov.lk) නවතම සම්මුඛ පරීක්ෂණ නාමලේඛන පරීක්ෂා කරන්න.",
        "සෑම නිවේදනයකම සඳහන් අවසන් දිනට පෙර ලියාපදිංචි තැපෑලෙන් හෝ මාර්ගගතව අයදුම් කරන්න.",
      ],
      date: "2026-12-13",
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
    },
    {
      id: "n-3",
      category: "identity",
      title: "මාර්ගගත විදේශ ගමන් බලපත්‍ර වෙන්කිරීම සහ එක්දින සේවා මාර්ගෝපදේශ",
      summary:
        "බත්තරමුල්ල හෝ ප්‍රාදේශීය කාර්යාල වෙත පැමිණීමට පෙර immigration.gov.lk වෙතින් දිනයක් වෙන් කරගත යුතුය.",
      details:
        "ආගමන හා විගමන දෙපාර්තමේන්තුව මගින් සාමාන්‍ය සහ එක්දින විදේශ ගමන් බලපත්‍ර නිකුත් කිරීම සඳහා කල්තියා මාර්ගගතව දිනයක් වෙන් කරගැනීම අනිවාර්ය කර ඇත. මුල් උප්පැන්න සහතිකය, ජාතික හැඳුනුම්පත සහ ඡායාරූප රිසිට්පත රැගෙන යා යුතුය.",
      keyPoints: [
        "immigration.gov.lk වෙබ් අඩවියට පිවිස ඔබට පහසු දිනයක් සහ වේලාවක් වෙන් කරගන්න.",
        "අනුමත ඡායාරූප ශාලාවකින් ICAO ප්‍රමිතියේ ඡායාරූපයක් ලබාගෙන එහි රිසිට්පත රැගෙන යන්න.",
        "එක්දින සේවා ගාස්තුව රු. 20,000 ක් වන අතර සාමාන්‍ය සේවා ගාස්තුව රු. 10,000 කි.",
      ],
      date: "2026-12-12",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-4",
      category: "identity",
      title: "ජාතික හැඳුනුම්පත් (NIC) එක්දින සහ සාමාන්‍ය සේවා මාර්ගෝපදේශ — DRP",
      summary:
        "නව හැඳුනුම්පත්, සංශෝධන සහ නැතිවූ හැඳුනුම්පත් නැවත ලබාගැනීම සඳහා පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තු උපදෙස්.",
      details:
        "පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව (DRP) හරහා නව ජාතික හැඳුනුම්පතක් ලබාගැනීමේදී ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් සහතික කළ අයදුම්පත සමඟ මුල් උප්පැන්න සහතිකය ඉදිරිපත් කළ යුතුය.",
      keyPoints: [
        "ග්‍රාම නිලධාරී සහතික කළ D.R.P/1,7,8 අයදුම්පත සහ මුල් උප්පැන්න සහතිකය රැගෙන එන්න.",
        "නැතිවූ හැඳුනුම්පතක් සඳහා පොලිස් පැමිණිල්ලේ සහතික කළ පිටපත අනිවාර්ය වේ.",
        "අනුමත ඡායාරූප ශාලාවකින් ලබාගත් ICAO ඡායාරූප රිසිට්පත ඉදිරිපත් කරන්න.",
      ],
      date: "2026-12-10",
      source: "drp.gov.lk",
      url: "https://drp.gov.lk",
    },
    {
      id: "n-5",
      category: "transport",
      title: "රියදුරු බලපත්‍ර අලුත් කිරීම සහ NTMI වෛද්‍ය සහතික මාර්ගගතව වෙන්කිරීම",
      summary:
        "වේරහැර සහ දිස්ත්‍රික් DMT කාර්යාල සඳහා NTMI වෛද්‍ය පරීක්ෂණ දිනයන් කල්තියා වෙන් කරවා ගන්න.",
      details:
        "මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තුව (DMT) මගින් නව රියදුරු බලපත්‍ර ලබාගැනීමේදී හෝ අලුත් කිරීමේදී ජාතික ප්‍රවාහන වෛද්‍ය ආයතනයේ (NTMI) වෛද්‍ය සහතිකය කල්තියා ලබාගත යුතුය.",
      keyPoints: [
        "ntmi.lk හෝ eChannelling හරහා වෛද්‍ය පරීක්ෂණය සඳහා දිනයක් වෙන් කරගන්න.",
        "පැරණි රියදුරු බලපත්‍රය, ජාතික හැඳුනුම්පත සහ වෛද්‍ය සහතිකය DMT කාර්යාලයට රැගෙන යන්න.",
        "වාහන ආදායම් බලපත්‍ර පළාත් මෝටර් රථ ප්‍රවාහන දෙපාර්තමේන්තු වෙබ් අඩවි හරහා මාර්ගගතව අලුත් කළ හැක.",
      ],
      date: "2026-12-08",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
    {
      id: "n-6",
      category: "welfare_finance",
      title: "අස්වැසුම සුබසාධන දීමනා, EPF/ETF ශේෂයන් සහ විශ්‍රාම වැටුප් ඩිජිටල් සේවා",
      summary:
        "අස්වැසුම ප්‍රතිලාභ තත්ත්වය, EPF සාමාජික ශේෂයන් සහ විශ්‍රාම වැටුප් තොරතුරු නිල වෙබ් අඩවි හරහා පරීක්ෂා කරන්න.",
      details:
        "සුබසාධක ප්‍රතිලාභ මණ්ඩලය (wbb.gov.lk), මහ බැංකු EPF දෙපාර්තමේන්තුව (epf.lk) සහ විශ්‍රාම වැටුප් දෙපාර්තමේන්තුව (pensions.gov.lk) මගින් මහජනතාවට මාර්ගගතව තොරතුරු පරීක්ෂා කිරීමේ පහසුකම් සලසා ඇත.",
      keyPoints: [
        "අස්වැසුම ප්‍රතිලාභී තොරතුරු සහ අභියාචනා තත්ත්වය wbb.gov.lk වෙතින් බලන්න.",
        "EPF ශේෂයන් සහ SMS සේවාව සඳහා epf.lk වෙත පිවිසෙන්න.",
        "විශ්‍රාමිකයන්ට ප්‍රාදේශීය ලේකම් කාර්යාල හෝ බැංකු හරහා ජීවිත සහතික ඉදිරිපත් කළ හැක.",
      ],
      date: "2026-12-05",
      source: "wbb.gov.lk",
      url: "https://wbb.gov.lk",
    },
    {
      id: "n-7",
      category: "notices",
      title: "කාලගුණ අනතුරු ඇඟවීම් සහ ආපදා කළමනාකරණ හදිසි නිවේදන — Met Dept / DMC",
      summary:
        "දිවයිනේ දිස්ත්‍රික්ක සඳහා නිකුත් කරන නවතම කාලගුණ අනාවැකි, තද වැසි සහ නායයෑම් අනතුරු ඇඟවීම්.",
      details:
        "කාලගුණ විද්‍යා දෙපාර්තමේන්තුව (meteo.gov.lk) සහ ආපදා කළමනාකරණ මධ්‍යස්ථානය (dmc.gov.lk) විසින් දෛනික කාලගුණ තත්ත්වයන් සහ හදිසි ආපදා නිවේදන නිකුත් කරනු ලැබේ.",
      keyPoints: [
        "ඕනෑම හදිසි ආපදා තත්ත්වයකදී පැය 24 පුරා ක්‍රියාත්මක 117 අංකය අමතන්න.",
        "දිස්ත්‍රික් මට්ටමේ කාලගුණ වාර්තා meteo.gov.lk වෙතින් ලබාගන්න.",
      ],
      date: "2026-12-02",
      source: "meteo.gov.lk",
      url: "https://meteo.gov.lk",
    },
    {
      id: "n-8",
      category: "notices",
      title: "1919 රාජ්‍ය තොරතුරු කේන්ද්‍රය — රාජ්‍ය සේවා නාමාවලිය සහ චක්‍රලේඛ",
      summary:
        "ඕනෑම දුරකථනයකින් 1919 අමතා රජයේ කාර්යාල වේලාවන්, අවශ්‍ය ලේඛන සහ නවතම චක්‍රලේඛ තොරතුරු ලබා ගන්න.",
      details:
        "ශ්‍රී ලංකා තොරතුරු හා සන්නිවේදන තාක්ෂණ නියෝජිතායතනය (ICTA) මගින් පවත්වාගෙන යනු ලබන 1919 සේවාව හරහා රාජ්‍ය ආයතන 1,500කට අධික සංඛ්‍යාවක තොරතුරු සිංහල, දෙමළ සහ ඉංග්‍රීසි භාෂාවලින් ලබාගත හැක.",
      keyPoints: [
        "දිනපතා පෙ.ව. 8.00 සිට ප.ව. 8.00 දක්වා 1919 අමතා තොරතුරු ලබාගත හැක.",
        "රජයේ අයදුම්පත් සහ ආයතන ලිපිනයන් gic.gov.lk වෙතින් බාගත කරගන්න.",
      ],
      date: "2026-11-28",
      source: "gic.gov.lk",
      url: "https://gic.gov.lk",
    },
  ],
  ta: [
    {
      id: "n-1",
      category: "exams",
      title: "க.பொ.த உயர்தர, சாதாரண தர & புலமைப்பரிசில் பரீட்சை முடிவுகள் — பரீட்சைத் திணைக்களம்",
      summary:
        "பரீட்சை முடிவுகள், மீள்பரிசீலனை மற்றும் சான்றிதழ் பிரதிகளை doenets.lk இணையதளம் மூலம் பெறலாம்.",
      details:
        "மாணவர்கள் மற்றும் விண்ணப்பதாரர்கள் க.பொ.த சாதாரண தர மற்றும் உயர்தர பரீட்சை முடிவுகளைப் பார்க்கவும், உள்நாட்டு மற்றும் வெளிநாட்டு தேவைகளுக்கான மின்-சான்றிதழ்களை (e-Certificate) விண்ணப்பிக்கவும் doenets.lk தளத்தைப் பயன்படுத்தலாம்.",
      keyPoints: [
        "சுட்டெண் அல்லது தேசிய அடையாள அட்டை இலக்கத்தைப் பயன்படுத்தி doenets.lk இல் முடிவுகளைப் பார்க்கவும்.",
        "மேலதிக விவரங்களுக்கு பரீட்சைத் திணைக்களத்தின் 1911 என்ற இலக்கத்தை அழைக்கவும்.",
      ],
      date: "2026-12-14",
      source: "doenets.lk",
      url: "https://doenets.lk",
    },
    {
      id: "n-2",
      category: "jobs_gazette",
      title: "வாராந்த இலங்கை அரச வர்த்தமானி — அரச வேலைவாய்ப்பு & நேர்முகத் தேர்வுகள்",
      summary:
        "அரச சேவை வெற்றிடங்கள், விண்ணப்பக் கோரல்கள் மற்றும் நேர்முகத் தேர்வு அறிவிப்புகளை documents.gov.lk இல் பெறலாம்.",
      details:
        "அரசாங்க அச்சுத் திணைக்களத்தால் ஒவ்வொரு வெள்ளிக்கிழமையும் வெளியிடப்படும் அரச வர்த்தமானியின் பகுதி I (பிரிவு IIA) இல் அரச வேலைவாய்ப்பு வெற்றிடங்கள் மற்றும் நேர்முகத் தேர்வு அறிவிப்புகள் வெளியிடப்படுகின்றன.",
      keyPoints: [
        "documents.gov.lk தளத்திலிருந்து தமிழ், சிங்களம் மற்றும் ஆங்கிலத்தில் வர்த்தமானியைப் பதிவிறக்கவும்.",
        "அரச சேவை ஆணைக்குழுவின் (psc.gov.lk) நேர்முகத் தேர்வு பட்டியல்களைப் பார்வையிடவும்.",
      ],
      date: "2026-12-13",
      source: "documents.gov.lk",
      url: "https://documents.gov.lk",
    },
    {
      id: "n-3",
      category: "identity",
      title: "ஆன்லைன் கடவுச்சீட்டு முன்பதிவு & ஒரு நாள் சேவை வழிகாட்டல்",
      summary:
        "பத்தரமுல்ல அல்லது பிரதேச அலுவலகங்களுக்குச் செல்லும் முன் immigration.gov.lk தளத்தில் நேரம் ஒதுக்க வேண்டும்.",
      details:
        "குடிவரவு மற்றும் குடியகல்வுத் திணைக்களம் சாதாரண மற்றும் ஒரு நாள் கடவுச்சீட்டு சேவைகளுக்கு முன்கூட்டியே ஆன்லைன் முன்பதிவு செய்வதைக் கட்டாயமாக்கியுள்ளது.",
      keyPoints: [
        "immigration.gov.lk தளத்தில் திகதி மற்றும் நேரத்தை முன்பதிவு செய்யவும்.",
        "அங்கீகரிக்கப்பட்ட புகைப்பட நிலையத்திலிருந்து ICAO புகைப்பட ரசீதைப் பெற்றுச் செல்லவும்.",
      ],
      date: "2026-12-12",
      source: "immigration.gov.lk",
      url: "https://immigration.gov.lk",
    },
    {
      id: "n-4",
      category: "transport",
      title: "சாரதி அனுமதிப்பத்திரம் புதுப்பித்தல் & NTMI மருத்துவ சான்றிதழ் முன்பதிவு",
      summary:
        "வேரஹெர மற்றும் மாவட்ட DMT அலுவலகங்களுக்கு NTMI மருத்துவப் பரிசோதனை நேரத்தை முன்கூட்டியே பதிவு செய்யவும்.",
      details:
        "சாரதி அனுமதிப்பத்திரத்தைப் புதுப்பிக்க அல்லது புதிய அனுமதிப்பத்திரம் பெற தேசிய போக்குவரத்து மருத்துவ நிறுவனத்தின் (NTMI) மருத்துவச் சான்றிதழ் அவசியம்.",
      keyPoints: [
        "ntmi.lk அல்லது eChannelling மூலம் மருத்துவப் பரிசோதனைக்கு நேரம் ஒதுக்கவும்.",
        "பழைய சாரதி அனுமதிப்பத்திரம் மற்றும் தேசிய அடையாள அட்டையை எடுத்துச் செல்லவும்.",
      ],
      date: "2026-12-08",
      source: "dmt.gov.lk",
      url: "https://dmt.gov.lk",
    },
  ],
};

function decodeXmlEntities(text: string): string {
  return text
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/<[^>]+>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function formatDateIso(rawDate: string): string {
  const parsed = Date.parse(rawDate);
  if (!Number.isNaN(parsed)) {
    return new Date(parsed).toISOString().slice(0, 10);
  }
  return new Date().toISOString().slice(0, 10);
}

async function fetchLast30DaysCitizenRss(): Promise<RawArticle[]> {
  const articles: RawArticle[] = [];
  const feeds = [
    {
      url: "https://google.com",
      defaultSource: "gov.lk",
    },
    {
      url: "https://google.com",
      defaultSource: "gov.lk",
    },
    {
      url: "https://news.lk",
      defaultSource: "news.lk",
    },
  ];

  await Promise.allSettled(
    feeds.map(async (feed) => {
      try {
        const res = await fetch(feed.url, {
          cache: "no-store",
          headers: { "User-Agent": "Mozilla/5.0 GovGuideSL/1.0" },
          signal: AbortSignal.timeout(6500),
        });
        if (!res.ok) return;
        const xml = await res.text();
        const items = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
        for (const block of items.slice(0, 10)) {
          const titleRaw = block.match(/<title>([\s\S]*?)<\/title>/)?.[1] || "";
          const linkRaw = block.match(/<link>([\s\S]*?)<\/link>/)?.[1] || "";
          const descRaw =
            block.match(/<description>([\s\S]*?)<\/description>/)?.[1] || "";
          const pubRaw = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/)?.[1] || "";
          const srcRaw = block.match(/<source[^>]*>([\s\S]*?)<\/source>/)?.[1] || "";

          const title = decodeXmlEntities(titleRaw);
          const link = decodeXmlEntities(linkRaw);
          const snippet = decodeXmlEntities(descRaw) || title;
          const source = decodeXmlEntities(srcRaw) || feed.defaultSource;

          if (title && link) {
            articles.push({
              title,
              link,
              snippet: snippet.slice(0, 350),
              date: formatDateIso(pubRaw),
              source,
            });
          }
        }
      } catch {
        // ignore single feed error
      }
    })
  );

  const seen = new Set<string>();
  return articles
    .filter((a) => {
      const key = a.title.toLowerCase().slice(0, 45);
      if (seen.has(key)) return false;
      seen.add(key);
      return true;
    })
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 20);
}

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const lang = searchParams.get("lang") || "en";
  const langName =
    lang === "si"
      ? "Sinhala (use official Sri Lankan government terms: පුද්ගලයින් ලියාපදිංචි කිරීමේ දෙපාර්තමේන්තුව, ආගමන හා විගමන දෙපාර්තමේන්තුව, විභාග දෙපාර්තමේන්තුව, රාජ්‍ය සේවා කොමිෂන් සභාව)"
      : lang === "ta"
        ? "Tamil"
        : "English";

  const serperKey = process.env.SERPER_API_KEY;
  const groqKey = process.env.GROQ_API_KEY;

  let rawArticles: RawArticle[] = [];

  if (serperKey) {
    try {
      const serperEndpoint = "https://" + "google." + "serper.dev" + "/search";
      const serperRes = await fetch(serperEndpoint, {
        method: "POST",
        headers: {
          "X-API-KEY": serperKey,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          q: "Sri Lanka (exam results OR doenets OR gazette OR interview OR calling applications OR passport OR NIC OR DMT OR Aswesuma OR holiday)",
          gl: "lk",
          tbs: "qdr:m",
          num: 18,
        }),
        cache: "no-store",
      });

      if (serperRes.ok) {
        const serperData = (await serperRes.json()) as {
          organic?: Array<{
            title?: string;
            link?: string;
            snippet?: string;
            date?: string;
          }>;
        };
        rawArticles = (serperData.organic || [])
          .filter((o) => o.title && o.link)
          .map((o) => ({
            title: o.title!,
            link: o.link!,
            snippet: o.snippet || o.title!,
            date: formatDateIso(o.date || ""),
            source: (() => {
              try {
                return new URL(o.link!).hostname.replace(/^www\./, "");
              } catch {
                return "gov.lk";
              }
            })(),
          }));
      }
    } catch {
      // fall through
    }
  }

  if (rawArticles.length === 0) {
    rawArticles = await fetchLast30DaysCitizenRss();
  }

  if (rawArticles.length > 0 && groqKey) {
    try {
      const groq = new Groq({ apiKey: groqKey });
      const completion = await groq.chat.completions.create({
        model: "llama-3.3-70b-versatile",
        temperature: 0.2,
        max_completion_tokens: 4096,
        messages: [
          {
            role: "system",
            content: `You are a Sri Lankan Citizen Public Service Notice Editor.
Filter the provided last-30-days Sri Lanka search results and KEEP ONLY practical, citizen-facing official updates across these 6 categories:
1. "exams": Exam results, cut-off marks, university admissions (UGC), A/L, O/L, Grade 5 Scholarship, Efficiency Bar (EB) & government competitive exams.
2. "jobs_gazette": Government job vacancies, Gazette notifications, calling applications, and interview schedules (PSC, Ministries, Teaching, Nursing, Development Officers).
3. "identity": NIC (DRP), Passport (Immigration), Birth/Marriage/Death certificates, Police Clearance.
4. "transport": Driving License (DMT), NTMI medical, Vehicle Revenue License, Railway/SLTB special timetables, traffic notices.
5. "welfare_finance": Aswesuma, Samurdhi, EPF/ETF, Pensions, Inland Revenue (TIN/Tax), student loans.
6. "notices": Special public holidays, Met Dept / DMC weather alerts, CEB/Water Board scheduled interruptions, official circulars.

STRICTLY EXCLUDE party politics, speeches, foreign diplomacy, and ribbon-cutting news.
Produce 10 to 15 rich, accurate, detailed items in ${langName}.
Return ONLY a valid JSON array (no markdown fences) where each object has:
- "id": short string
- "category": strictly one of "exams", "jobs_gazette", "identity", "transport", "welfare_finance", "notices"
- "title": clear, accurate headline in ${langName}
- "summary": 2-sentence overview in ${langName}
- "details": comprehensive 3-4 sentence explanation in ${langName} covering what citizens need to know, eligibility, deadlines, or official steps
- "keyPoints": array of 2-3 actionable bullet points in ${langName} (e.g., official portal URL, hotline, required documents, or deadline)
- "date": exact YYYY-MM-DD from the input
- "source": exact publisher/domain name from the input
- "url": exact URL from the input`,
          },
          {
            role: "user",
            content: JSON.stringify(rawArticles),
          },
        ],
      });

      const raw = (completion.choices[0]?.message?.content || "").trim();
      const cleaned = raw.replace(/^```json\s*/i, "").replace(/```$/i, "").trim();
      const parsed = JSON.parse(cleaned) as NewsItem[];

      if (Array.isArray(parsed) && parsed.length > 0) {
        return NextResponse.json({
          items: parsed.slice(0, 16),
          grounded: true,
        });
      }
    } catch {
      // fall through
    }
  }

  if (rawArticles.length > 0) {
    return NextResponse.json({
      items: rawArticles.slice(0, 16).map((a, idx) => ({
        id: `live-rss-${idx}`,
        category: "notices" as const,
        title: a.title,
        summary: a.snippet,
        details: a.snippet,
        keyPoints: [`Source: ${a.source}`, `Published Date: ${a.date}`],
        date: a.date,
        source: a.source,
        url: a.link,
      })),
      grounded: true,
    });
  }

  return NextResponse.json({
    items: FALLBACK_NEWS[lang] || FALLBACK_NEWS.en,
    grounded: false,
  });
}
