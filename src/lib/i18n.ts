import type { Language } from "./types";

export interface UIStrings {
  appName: string;
  tagline: string;
  heroGreeting: string;
  heroBadge: string;
  heroTitle: string;
  heroSubtitle: string;
  heroAiCta: string;
  totalServicesLabel: string;
  completeOnlineTitle: string;
  openOfficialPortal: string;
  downloadFormsHeading: string;
  downloadPdfBtn: string;
  findPdfBtn: string;
  goToDownloadsBtn: string;
  reportBrokenLinkBtn: string;
  searchingGovLk: string;
  linkUpdatedBadge: string;
  quickAccessLabel: string;
  statsServices: string;
  statsPortals: string;
  statsHotline: string;
  quickJumpLabel: string;
  stepsCountLabel: string;
  docsCountLabel: string;
  navServices: string;
  navAssistant: string;
  navPortals: string;
  hotlineBadge: string;
  call1919: string;
  officeTipsBtn: string;
  officeTipsTitle: string;
  officeTipsSubtitle: string;
  close: string;
  searchPlaceholder: string;
  allCategories: string;
  catIdentityCivil: string;
  catVehicles: string;
  catBusinessTax: string;
  catLandUtilities: string;
  catWelfareEducation: string;
  docsReady: string;
  allReadyBadge: string;
  allReadyBanner: string;
  viewChecklist: string;
  askAiService: string;
  tabChecklist: string;
  tabSteps: string;
  tabFees: string;
  originalsHeading: string;
  copiesHeading: string;
  photoHeading: string;
  feesHeading: string;
  processingHeading: string;
  officialPortalLabel: string;
  lastVerifiedLabel: string;
  resetChecklist: string;
  copyChecklist: string;
  copiedChecklist: string;
  checklistSavedNote: string;
  aiTitle: string;
  aiSubtitle: string;
  aiNewChat: string;
  aiInputPlaceholder: string;
  aiSend: string;
  aiThinking: string;
  aiWelcomeTitle: string;
  aiWelcomeBody: string;
  aiSuggestedLabel: string;
  aiSuggestedPrompts: string[];
  aiChecklistHeading: string;
  aiStepsHeading: string;
  aiFeesHeading: string;
  aiSourcesHeading: string;
  aiVerifiedBadge: string;
  aiUnverifiedBadge: string;
  aiNewServiceSavedBadge: string;
  aiModeGemini: string;
  aiModeOffline: string;
  portalsTitle: string;
  portalsSubtitle: string;
  noResults: string;
  clearSearch: string;
  backToServices: string;
}

export const UI_STRINGS: Record<Language, UIStrings> = {
  en: {
    appName: "GovGuide SL",
    tagline: "Verified Sri Lankan Public Service & Form Navigator",
    heroGreeting: "Ayubowan! Welcome to Sri Lanka's Service Guide",
    heroBadge: "Trilingual Citizen Companion",
    heroTitle: "Prepare every government document before you visit",
    heroSubtitle:
      "Check official requirements, Grama Niladhari & Divisional Secretariat steps, and LKR fees — or ask our verified AI guide.",
    heroAiCta: "Ask AI Assistant",
    totalServicesLabel: "Total Available Services",
    completeOnlineTitle: "Complete This Online",
    openOfficialPortal: "Open Official Portal",
    downloadFormsHeading: "Download Official Forms",
    downloadPdfBtn: "Download PDF",
    findPdfBtn: "Find Official PDF Form",
    goToDownloadsBtn: "Go to Downloads",
    reportBrokenLinkBtn: "Report Broken Link",
    searchingGovLk: "Searching .gov.lk...",
    linkUpdatedBadge: "Link Updated!",
    quickAccessLabel: "Quick Access",
    statsServices: "14 Core Services",
    statsPortals: "8 .gov.lk Portals",
    statsHotline: "1919 GIC Hotline",
    quickJumpLabel: "Quick access:",
    stepsCountLabel: "steps",
    docsCountLabel: "docs",
    navServices: "Services & Checklists",
    navAssistant: "AI Guide",
    navPortals: "Official Portals",
    hotlineBadge: "Need another service? Call 1919 (GIC)",
    call1919: "Call 1919",
    officeTipsBtn: "Office Tips",
    officeTipsTitle: "Divisional Secretariat & Grama Niladhari Tips",
    officeTipsSubtitle: "Practical guidance before visiting Sri Lankan public offices",
    close: "Close",
    searchPlaceholder: "Search NIC, Passport, Birth Certificate, Driving License...",
    allCategories: "All",
    catIdentityCivil: "Identity & Civil",
    catVehicles: "Vehicles",
    catBusinessTax: "Business & Tax",
    catLandUtilities: "Land & Utilities",
    catWelfareEducation: "Welfare & Education",
    docsReady: "docs ready",
    allReadyBadge: "100% Ready",
    allReadyBanner: "All required documents checked! You are ready to visit the office.",
    viewChecklist: "Open Checklist & Steps",
    askAiService: "Ask AI about this service",
    tabChecklist: "Document Checklist",
    tabSteps: "Step-by-Step",
    tabFees: "Fees & Portal",
    originalsHeading: "Original Documents Required",
    copiesHeading: "Certified Photocopies & Supporting Proof",
    photoHeading: "Photo Specifications",
    feesHeading: "Official Fees (LKR)",
    processingHeading: "Estimated Processing Time",
    officialPortalLabel: "Official Department Portal",
    lastVerifiedLabel: "Last verified",
    resetChecklist: "Reset",
    copyChecklist: "Copy List",
    copiedChecklist: "Copied!",
    checklistSavedNote: "Checklist progress is saved automatically on this device.",
    aiTitle: "GovGuide AI Assistant",
    aiSubtitle: "Strictly grounded in verified .gov.lk records",
    aiNewChat: "New Chat",
    aiInputPlaceholder: "Ask about NIC, passport one-day, birth certificate, or license renewal...",
    aiSend: "Ask",
    aiThinking: "Searching official .gov.lk sources...",
    aiWelcomeTitle: "Ask any question about verified public services",
    aiWelcomeBody:
      "I answer strictly from verified Sri Lankan government workflows and attach interactive checklists plus official .gov.lk links. If a rule isn't in my dataset, I'll guide you to the 1919 GIC hotline.",
    aiSuggestedLabel: "Tap a common question to start:",
    aiSuggestedPrompts: [
      "What documents do I need to renew my passport in one day?",
      "Grama Niladhari certificate steps for a new NIC",
      "How do I get a certified copy of my birth certificate?",
      "What do I need for driving license renewal & NTMI medical?",
      "How do I apply for a Police Clearance Certificate?",
    ],
    aiChecklistHeading: "Interactive Document Checklist",
    aiStepsHeading: "Verified Process Steps",
    aiFeesHeading: "Official Fees & Time",
    aiSourcesHeading: "Verified Official Sources",
    aiVerifiedBadge: "Verified .gov.lk Match",
    aiUnverifiedBadge: "Outside Dataset • Call 1919",
    aiNewServiceSavedBadge: "New service verified from .gov.lk & saved to directory",
    aiModeGemini: "Gemini 2.5 Flash RAG",
    aiModeOffline: "Verified Local RAG",
    portalsTitle: "Verified Sri Lankan Government Portals",
    portalsSubtitle: "Official .gov.lk portals referenced by GovGuide SL",
    noResults: "No matching services in the offline directory.",
    clearSearch: "Clear search",
    backToServices: "Back to Directory",
  },
  si: {
    appName: "GovGuide SL",
    tagline: "තහවුරු කළ ශ්‍රී ලංකා රාජ්‍ය සේවා සහ ආකෘති මාර්ගෝපදේශකය",
    heroGreeting: "ආයුබෝවන්! ශ්‍රී ලංකා රාජ්‍ය සේවා මාර්ගෝපදේශකයට සාදරයෙන් පිළිගනිමු",
    heroBadge: "ත්‍රෛභාෂික පුරවැසි සහායකයා",
    heroTitle: "කාර්යාලයට යාමට පෙර සියලු ලේඛන නිවැරදිව සූදානම් කරගන්න",
    heroSubtitle:
      "නිල අවශ්‍යතා, ග්‍රාම නිලධාරී සහ ප්‍රාදේශීය ලේකම් පියවර, සහ රු. ගාස්තු පරීක්ෂා කරන්න — නැතිනම් AI සහායකයාගෙන් විමසන්න.",
    heroAiCta: "AI සහායකගෙන් අසන්න",
    totalServicesLabel: "ලබාගත හැකි මුළු සේවා",
    completeOnlineTitle: "මාර්ගගතව (Online) සම්පූර්ණ කරන්න",
    openOfficialPortal: "නිල ද්වාරය විවෘත කරන්න",
    downloadFormsHeading: "නිල ආකෘති පත්‍ර බාගත කරන්න",
    downloadPdfBtn: "PDF බාගත කරන්න",
    findPdfBtn: "නිල PDF ආකෘතිය සොයන්න",
    goToDownloadsBtn: "බාගත කිරීම් පිටුවට",
    reportBrokenLinkBtn: "අක්‍රිය සබැඳිය වාර්තා කරන්න",
    searchingGovLk: ".gov.lk වෙබ් අඩවියේ සොයමින්...",
    linkUpdatedBadge: "සබැඳිය යාවත්කාලීන කරන ලදී!",
    quickAccessLabel: "ඉක්මන් පිවිසුම",
    statsServices: "ප්‍රධාන සේවා 14",
    statsPortals: "නිල .gov.lk අඩවි 8",
    statsHotline: "1919 GIC දුරකථන",
    quickJumpLabel: "ඉක්මන් පිවිසුම:",
    stepsCountLabel: "පියවර",
    docsCountLabel: "ලේඛන",
    navServices: "සේවා සහ ලැයිස්තු",
    navAssistant: "AI සහායක",
    navPortals: "නිල වෙබ් අඩවි",
    hotlineBadge: "වෙනත් සේවාවක්ද? 1919 (GIC) අමතන්න",
    call1919: "1919 අමතන්න",
    officeTipsBtn: "කාර්යාල උපදෙස්",
    officeTipsTitle: "ප්‍රාදේශීය ලේකම් සහ ග්‍රාම නිලධාරී කාර්යාල උපදෙස්",
    officeTipsSubtitle: "රජයේ කාර්යාලයට යාමට පෙර දැනගත යුතු ප්‍රායෝගික කරුණු",
    close: "වසන්න",
    searchPlaceholder: "හැඳුනුම්පත්, විදේශ ගමන් බලපත්‍ර, උප්පැන්න, රියදුරු බලපත්‍ර සොයන්න...",
    allCategories: "සියල්ල",
    catIdentityCivil: "හැඳුනුම්පත් සහ සිවිල්",
    catVehicles: "වාහන",
    catBusinessTax: "ව්‍යාපාර සහ බදු",
    catLandUtilities: "ඉඩම් සහ පහසුකම්",
    catWelfareEducation: "සුබසාධන සහ අධ්‍යාපන",
    docsReady: "ලේඛන සූදානම්",
    allReadyBadge: "100% සූදානම්",
    allReadyBanner: "සියලු අවශ්‍ය ලේඛන සලකුණු කර ඇත! ඔබ කාර්යාලයට යාමට සූදානම්.",
    viewChecklist: "ලේඛන සහ පියවර බලන්න",
    askAiService: "මෙම සේවාව ගැන AI වෙතින් අසන්න",
    tabChecklist: "ලේඛන ලැයිස්තුව",
    tabSteps: "පියවරෙන් පියවර",
    tabFees: "ගාස්තු සහ වෙබ් අඩවිය",
    originalsHeading: "අවශ්‍ය මුල් ලේඛන",
    copiesHeading: "සහතික කළ ඡායා පිටපත් සහ අමතර ලිපි",
    photoHeading: "ඡායාරූප ප්‍රමිතීන්",
    feesHeading: "නිල ගාස්තු (රු.)",
    processingHeading: "ඇස්තමේන්තුගත කාලය",
    officialPortalLabel: "නිල දෙපාර්තමේන්තු වෙබ් අඩවිය",
    lastVerifiedLabel: "අවසන් තහවුරු කිරීම",
    resetChecklist: "යළි සකසන්න",
    copyChecklist: "පිටපත් කරන්න",
    copiedChecklist: "පිටපත් විය!",
    checklistSavedNote: "ඔබේ ලැයිස්තු ප්‍රගතිය මෙම උපාංගයේ ස්වයංක්‍රීයව සුරැකේ.",
    aiTitle: "GovGuide AI සහායක",
    aiSubtitle: "තහවුරු කළ .gov.lk දත්ත මත පමණක් පදනම් වේ",
    aiNewChat: "නව කතාබහ",
    aiInputPlaceholder: "NIC, එක්දින ගමන් බලපත්‍ර, උප්පැන්න සහතික හෝ රියදුරු බලපත්‍ර ගැන අසන්න...",
    aiSend: "අසන්න",
    aiThinking: "නිල .gov.lk මූලාශ්‍ර පරීක්ෂා කරමින් පවතී...",
    aiWelcomeTitle: "තහවුරු කළ රාජ්‍ය සේවා පිළිබඳ ඕනෑම ප්‍රශ්නයක් අසන්න",
    aiWelcomeBody:
      "මම පිළිතුරු දෙන්නේ තහවුරු කළ ශ්‍රී ලංකා රජයේ දත්ත පදනම් කරගෙන පමණි. අදාළ සේවාව දත්ත ගබඩාවේ නොමැති නම් 1919 GIC දුරකථන අංකය වෙත යොමු කරමි.",
    aiSuggestedLabel: "ආරම්භ කිරීමට ප්‍රශ්නයක් තෝරන්න:",
    aiSuggestedPrompts: [
      "එක්දින සේවාවෙන් විදේශ ගමන් බලපත්‍රය අලුත් කිරීමට අවශ්‍ය ලේඛන මොනවාද?",
      "නව ජාතික හැඳුනුම්පතක් සඳහා ග්‍රාම නිලධාරී සහතිකය ගන්නේ කෙසේද?",
      "උප්පැන්න සහතිකයක සහතික කළ පිටපතක් ලබාගන්නේ කෙසේද?",
      "රියදුරු බලපත්‍රය අලුත් කිරීමට NTMI වෛද්‍ය සහතිකය ගන්නේ කෙසේද?",
      "පොලිස් නිෂ්කාශන වාර්තාවක් ලබාගන්නේ කෙසේද?",
    ],
    aiChecklistHeading: "සක්‍රීය ලේඛන ලැයිස්තුව",
    aiStepsHeading: "තහවුරු කළ පියවර",
    aiFeesHeading: "නිල ගාස්තු සහ කාලය",
    aiSourcesHeading: "තහවුරු කළ නිල මූලාශ්‍ර",
    aiVerifiedBadge: ".gov.lk තහවුරු කළ දත්ත",
    aiUnverifiedBadge: "දත්ත ගබඩාවෙන් පිටත • 1919 අමතන්න",
    aiNewServiceSavedBadge: ".gov.lk වෙතින් තහවුරු කර නාමාවලියට එක් කරන ලදී",
    aiModeGemini: "Gemini 2.5 Flash RAG",
    aiModeOffline: "තහවුරු කළ දේශීය RAG",
    portalsTitle: "තහවුරු කළ ශ්‍රී ලංකා රජයේ වෙබ් අඩවි",
    portalsSubtitle: "GovGuide SL මගින් භාවිතා කරන නිල .gov.lk ද්වාර",
    noResults: "ගැළපෙන සේවාවන් හමු නොවීය.",
    clearSearch: "සෙවුම මකන්න",
    backToServices: "සේවා නාමාවලියට",
  },
  ta: {
    appName: "GovGuide SL",
    tagline: "சரிபார்க்கப்பட்ட இலங்கை அரச சேவை மற்றும் படிவ வழிகாட்டி",
    heroGreeting: "வணக்கம்! இலங்கை அரச சேவை வழிகாட்டிக்கு நல்வரவு",
    heroBadge: "மும்மொழி குடிமக்கள் வழிகாட்டி",
    heroTitle: "அலுவலகத்திற்குச் செல்லும் முன் அனைத்து ஆவணங்களையும் தயார் செய்யுங்கள்",
    heroSubtitle:
      "அதிகாரப்பூர்வ தேவைகள், கிராம நிலதாரி & பிரதேச செயலக படிகள் மற்றும் கட்டணங்களைச் சரிபார்க்கவும் — அல்லது AI வழிகாட்டியிடம் கேளுங்கள்.",
    heroAiCta: "AI வழிகாட்டியிடம் கேளுங்கள்",
    totalServicesLabel: "மொத்தமுள்ள சேவைகள்",
    completeOnlineTitle: "இணையத்தில் (Online) விண்ணப்பிக்கவும்",
    openOfficialPortal: "அதிகாரப்பூர்வ தளத்தைத் திறக்கவும்",
    downloadFormsHeading: "அதிகாரப்பூர்வ படிவங்களைப் பதிவிறக்கவும்",
    downloadPdfBtn: "PDF பதிவிறக்கு",
    findPdfBtn: "அதிகாரப்பூர்வ PDF படிவத்தைத் தேடு",
    goToDownloadsBtn: "பதிவிறக்கப் பக்கத்திற்கு",
    reportBrokenLinkBtn: "பழுதான இணைப்பைப் புகாரளிக்கவும்",
    searchingGovLk: ".gov.lk இல் தேடுகிறது...",
    linkUpdatedBadge: "இணைப்பு புதுப்பிக்கப்பட்டது!",
    quickAccessLabel: "விரைவு அணுகல்",
    statsServices: "14 முக்கிய சேவைகள்",
    statsPortals: "8 .gov.lk தளங்கள்",
    statsHotline: "1919 GIC உதவி",
    quickJumpLabel: "விரைவு அணுகல்:",
    stepsCountLabel: "படிகள்",
    docsCountLabel: "ஆவணங்கள்",
    navServices: "சேவைகள் & பட்டியல்",
    navAssistant: "AI வழிகாட்டி",
    navPortals: "அதிகாரப்பூர்வ தளங்கள்",
    hotlineBadge: "வேறு சேவை தேவையா? 1919 (GIC) அழைக்கவும்",
    call1919: "1919 அழைக்க",
    officeTipsBtn: "அலுவலக குறிப்புகள்",
    officeTipsTitle: "பிரதேச செயலகம் & கிராம நிலதாரி அலுவலக குறிப்புகள்",
    officeTipsSubtitle: "அரசாங்க அலுவலகங்களுக்குச் செல்லும் முன் கவனிக்க வேண்டியவை",
    close: "மூடு",
    searchPlaceholder: "NIC, கடவுச்சீட்டு, பிறப்புச் சான்றிதழ், சாரதி அனுமதிப்பத்திரம் தேடுக...",
    allCategories: "அனைத்தும்",
    catIdentityCivil: "அடையாளம் & சிவில்",
    catVehicles: "வாகனங்கள்",
    catBusinessTax: "வணிகம் & வரி",
    catLandUtilities: "காணி & சேவைகள்",
    catWelfareEducation: "நலன்புரி & கல்வி",
    docsReady: "ஆவணங்கள் தயார்",
    allReadyBadge: "100% தயார்",
    allReadyBanner: "தேவையான அனைத்து ஆவணங்களும் சரிபார்க்கப்பட்டன! அலுவலகத்திற்குச் செல்லத் தயார்.",
    viewChecklist: "பட்டியல் & படிகளைப் பார்",
    askAiService: "இந்த சேவை பற்றி AI இடம் கேட்கவும்",
    tabChecklist: "ஆவணப் பட்டியல்",
    tabSteps: "படிப்படியான முறை",
    tabFees: "கட்டணம் & இணையதளம்",
    originalsHeading: "தேவையான அசல் ஆவணங்கள்",
    copiesHeading: "சான்றுப்படுத்தப்பட்ட நகல்கள் & ஆதாரங்கள்",
    photoHeading: "புகைப்பட விவரங்கள்",
    feesHeading: "அதிகாரப்பூர்வ கட்டணங்கள் (ரூ.)",
    processingHeading: "மதிப்பிடப்பட்ட கால அளவு",
    officialPortalLabel: "அதிகாரப்பூர்வ திணைக்கள இணையதளம்",
    lastVerifiedLabel: "கடைசியாக சரிபார்க்கப்பட்டது",
    resetChecklist: "மீட்டமை",
    copyChecklist: "பட்டியலை நகலெடு",
    copiedChecklist: "நகலெடுக்கப்பட்டது!",
    checklistSavedNote: "உங்கள் பட்டியல் முன்னேற்றம் இச்சாதனத்தில் தானாகச் சேமிக்கப்படும்.",
    aiTitle: "GovGuide AI உதவியாளர்",
    aiSubtitle: "சரிபார்க்கப்பட்ட .gov.lk தரவுகளின் அடிப்படையில் மட்டும்",
    aiNewChat: "புதிய உரையாடல்",
    aiInputPlaceholder: "NIC, ஒருநாள் கடவுச்சீட்டு, பிறப்புச் சான்றிதழ் அல்லது சாரதி உரிமம் பற்றி கேளுங்கள்...",
    aiSend: "கேள்",
    aiThinking: "அதிகாரப்பூர்வ .gov.lk ஆதாரங்களைத் தேடுகிறது...",
    aiWelcomeTitle: "சரிபார்க்கப்பட்ட அரச சேவைகள் குறித்து கேளுங்கள்",
    aiWelcomeBody:
      "நான் சரிபார்க்கப்பட்ட இலங்கை அரசாங்க தகவல்களின் அடிப்படையில் மட்டுமே பதிலளிப்பேன். தரவுத்தளத்தில் இல்லாத சேவைகளுக்கு 1919 GIC எண்ணை அழைக்குமாறு வழிகாட்டுவேன்.",
    aiSuggestedLabel: "தொடங்க ஒரு கேள்வியைத் தேர்ந்தெடுக்கவும்:",
    aiSuggestedPrompts: [
      "ஒருநாள் சேவையில் கடவுச்சீட்டைப் புதுப்பிக்க என்ன ஆவணங்கள் தேவை?",
      "புதிய NIC க்கு கிராம நிலதாரி சான்று எவ்வாறு பெறுவது?",
      "பிறப்புச் சான்றிதழின் சான்றுப்படுத்தப்பட்ட பிரதியை எவ்வாறு பெறுவது?",
      "சாரதி அனுமதிப்பத்திரம் புதுப்பிக்க NTMI மருத்துவப் பரிசோதனை எப்படி?",
      "பொலிஸ் நற்சான்றிதழ் (Police Clearance) எவ்வாறு விண்ணப்பிப்பது?",
    ],
    aiChecklistHeading: "செயல்முறை ஆவணப் பட்டியல்",
    aiStepsHeading: "சரிபார்க்கப்பட்ட செயல்முறை படிகள்",
    aiFeesHeading: "கட்டணம் & கால அளவு",
    aiSourcesHeading: "சரிபார்க்கப்பட்ட அதிகாரப்பூர்வ ஆதாரங்கள்",
    aiVerifiedBadge: ".gov.lk சரிபார்க்கப்பட்டது",
    aiUnverifiedBadge: "தரவுத்தளத்தில் இல்லை • 1919 அழைக்கவும்",
    aiNewServiceSavedBadge: ".gov.lk இலிருந்து சரிபார்க்கப்பட்டு பட்டியலில் சேமிக்கப்பட்டது",
    aiModeGemini: "Gemini 2.5 Flash RAG",
    aiModeOffline: "உள்ளூர் சரிபார்க்கப்பட்ட RAG",
    portalsTitle: "சரிபார்க்கப்பட்ட இலங்கை அரசாங்க இணையதளங்கள்",
    portalsSubtitle: "GovGuide SL பயன்படுத்தும் அதிகாரப்பூர்வ .gov.lk தளங்கள்",
    noResults: "பொருந்தும் சேவைகள் எதுவும் இல்லை.",
    clearSearch: "தேடலை அழி",
    backToServices: "சேவைப் பட்டியலுக்கு",
  },
};
