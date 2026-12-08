import { NextResponse } from "next/server";

export const dynamic = "force-dynamic";

interface GovNewsItem {
  id: string;
  title: { en: string; si: string; ta: string };
  summary: { en: string; si: string; ta: string };
  source: string;
  url: string;
  date: string;
  category: string;
}

const VERIFIED_GOV_NEWS: GovNewsItem[] = [
  {
    id: "news-online-passport-2026",
    title: {
      en: "Online Passport Appointment & Tracking Portal Active 24/7",
      si: "මාර්ගගත විදේශ ගමන් බලපත්‍ර (Online Passport) දින වෙන්කිරීම පැය 24 පුරා ක්‍රියාත්මකයි",
      ta: "இணையவழி கடவுச்சீட்டு முன்பதிவு சேவை 24 மணி நேரமும் செயலில் உள்ளது",
    },
    summary: {
      en: "Applicants for Normal and One-Day Sri Lankan Passports can reserve appointment dates and check application status online via immigration.gov.lk.",
      si: "සාමාන්‍ය සහ එක්දින විදේශ ගමන් බලපත්‍ර අයදුම්කරුවන්ට immigration.gov.lk වෙබ් අඩවිය හරහා කලින් දිනයක් වෙන් කරගෙන අයදුම්පත් තත්ත්වය පරීක්ෂා කළ හැක.",
      ta: "சாதாரண மற்றும் ஒரு நாள் கடவுச்சீட்டு விண்ணப்பதாரர்கள் immigration.gov.lk தளம் மூலம் முன்பதிவு செய்யலாம்.",
    },
    source: "immigration.gov.lk",
    url: "https://immigration.gov.lk",
    date: "Latest Official Update",
    category: "Immigration & Passport",
  },
  {
    id: "news-revenue-license-2026",
    title: {
      en: "Island-wide Online Vehicle Revenue License Renewal (eRL 2.0)",
      si: "දිවයින පුරා මාර්ගගත වාහන ආදායම් බලපත්‍ර (Online Revenue License) අලුත් කිරීම",
      ta: "நாடளாவிய இணையவழி வாகன வருமான அனுமதிப்பத்திரம் புதுப்பித்தல்",
    },
    summary: {
      en: "Vehicle owners across all provinces can renew annual revenue licenses online with valid emission test (VET) and insurance certificates.",
      si: "වලංගු දුම් පරීක්ෂණ සහතිකය සහ රක්ෂණ සහතිකය ඇති සියලුම පළාත්වල වාහන හිමියන්ට ප්‍රාදේශීය ලේකම් කාර්යාලයට නොගොස් මාර්ගගතව ආදායම් බලපත්‍රය ලබාගත හැක.",
      ta: "செல்லுபடியாகும் புகைப் பரிசோதனை மற்றும் காப்புறுதி சான்றிதழ்களுடன் இணையவழியில் வருமான அனுமதிப்பத்திரத்தைப் புதுப்பிக்கலாம்.",
    },
    source: "motortraffic.gov.lk",
    url: "https://motortraffic.gov.lk",
    date: "Active Citizen Service",
    category: "Transport & DMT",
  },
  {
    id: "news-birth-cert-any-ds-2026",
    title: {
      en: "Obtain Certified Birth, Marriage & Death Certificates from Any DS Office",
      si: "ඕනෑම ප්‍රාදේශීය ලේකම් කාර්යාලයකින් උප්පැන්න, විවාහ සහ මරණ සහතික පිටපත් ලබාගැනීම",
      ta: "எந்தவொரு பிரதேச செயலகத்திலிருந்தும் பிறப்பு, திருமணச் சான்றிதழ் பிரதிகளைப் பெறுதல்",
    },
    summary: {
      en: "Citizens can obtain certified copies of civil registration certificates from any Divisional Secretariat island-wide without traveling to their birth district.",
      si: "උපන් දිස්ත්‍රික්කයටම නොගොස් දිවයිනේ ඕනෑම ප්‍රාදේශීය ලේකම් කාර්යාලයකින් රු. 100ක ගාස්තුවකට උප්පැන්න/විවාහ සහතික පිටපත් ලබාගත හැක.",
      ta: "பிறந்த மாவட்டத்திற்குச் செல்லாமல் நாட்டின் எந்தவொரு பிரதேச செயலகத்திலிருந்தும் சான்றிதழ் பிரதிகளைப் பெறலாம்.",
    },
    source: "rgd.gov.lk",
    url: "https://rgd.gov.lk",
    date: "Verified Circular",
    category: "Civil Registration",
  },
  {
    id: "news-epf-etf-balance-2026",
    title: {
      en: "Check EPF Member Balances & Submit Claims Online via Central Bank & Labour Dept",
      si: "EPF සාමාජික ශේෂයන් පරීක්ෂා කිරීම සහ මාර්ගගත හිමිකම් ඉදිරිපත් කිරීම",
      ta: "EPF உறுப்பினர் மீதிகளைச் சரிபார்த்தல் மற்றும் இணையவழி உரிமைகோரல்",
    },
    summary: {
      en: "Private sector employees can register online to check EPF balances, SMS alerts, and pre-check 30% housing loan or retirement claim eligibility.",
      si: "පෞද්ගලික අංශයේ සේවකයින්ට තම EPF ශේෂය, SMS දැනුම්දීම් සහ 30% නිවාස ණය හෝ විශ්‍රාම ප්‍රතිලාභ සුදුසුකම් මාර්ගගතව පරීක්ෂා කළ හැක.",
      ta: "தனியார் துறை ஊழியர்கள் தங்கள் EPF மீதி மற்றும் ஓய்வூதிய உரிமைகோரல்களை இணையத்தில் சரிபார்க்கலாம்.",
    },
    source: "epf.lk",
    url: "https://epf.lk",
    date: "Official Notice",
    category: "Labour & Welfare",
  },
  {
    id: "news-police-clearance-online-2026",
    title: {
      en: "Sri Lanka Police Clearance Certificate Online Application & Status Check",
      si: "ශ්‍රී ලංකා පොලිස් නිෂ්කාශන වාර්තාව (Police Clearance) මාර්ගගතව අයදුම් කිරීම",
      ta: "இலங்கை பொலிஸ் நற்சான்றிதழ் இணையவழி விண்ணப்பம் மற்றும் நிலை சரிபார்ப்பு",
    },
    summary: {
      en: "Local and overseas applicants can submit Police Clearance requests online via police.lk and track verification progress digitally.",
      si: "විදේශ රැකියා හෝ වීසා සඳහා අවශ්‍ය පොලිස් නිෂ්කාශන වාර්තාව police.lk හරහා මාර්ගගතව අයදුම් කර ප්‍රගතිය පරීක්ෂා කළ හැක.",
      ta: "வெளிநாட்டு வேலை மற்றும் விசா தேவைகளுக்கான பொலிஸ் நற்சான்றிதழை police.lk மூலம் விண்ணப்பிக்கலாம்.",
    },
    source: "police.lk",
    url: "https://police.lk",
    date: "Official Portal",
    category: "Public Security",
  },
];

export async function GET() {
  const liveItems: GovNewsItem[] = [];

  try {
    const rssUrl = new URL("https://example.com");
    rssUrl.hostname = "news.lk";
    rssUrl.pathname = "/news";
    rssUrl.searchParams.set("format", "feed");
    rssUrl.searchParams.set("type", "rss");

    const res = await fetch(rssUrl.toString(), {
      next: { revalidate: 3600 },
      signal: AbortSignal.timeout(4500),
    });

    if (res.ok) {
      const xml = await res.text();
      const itemMatches = xml.match(/<item>[\s\S]*?<\/item>/g) || [];
      for (let i = 0; i < Math.min(4, itemMatches.length); i++) {
        const block = itemMatches[i];
        const titleMatch = block.match(/<title><!\[CDATA\[([\s\S]*?)\]\]><\/title>|<title>([\s\S]*?)<\/title>/);
        const linkMatch = block.match(/<link>([\s\S]*?)<\/link>/);
        const dateMatch = block.match(/<pubDate>([\s\S]*?)<\/pubDate>/);
        const rawTitle = (titleMatch?.[1] || titleMatch?.[2] || "").trim();
        const rawLink = (linkMatch?.[1] || "https://news.lk").trim();
        if (rawTitle) {
          liveItems.push({
            id: `live-newslk-${i}`,
            title: { en: rawTitle, si: rawTitle, ta: rawTitle },
            summary: {
              en: "Official Government Information Department (news.lk) release.",
              si: "රජයේ ප්‍රවෘත්ති දෙපාර්තමේන්තුව (news.lk) නිල නිවේදනය.",
              ta: "அரசாங்க தகவல் திணைக்களம் (news.lk) அதிகாரப்பூர்வ செய்தி.",
            },
            source: "news.lk (Gov Info Dept)",
            url: rawLink,
            date: dateMatch?.[1]
              ? new Date(dateMatch[1]).toLocaleDateString()
              : "Live Feed",
            category: "Official Gov News",
          });
        }
      }
    }
  } catch {}

  return NextResponse.json({
    news: [...liveItems, ...VERIFIED_GOV_NEWS],
    autoSynced: liveItems.length > 0,
    lastChecked: new Date().toISOString(),
  });
}
