import {
  Plus_Jakarta_Sans,
  Inter,
  Maname,
  Noto_Serif_Sinhala,
  Noto_Serif_Tamil,
  Hind_Madurai,
} from "next/font/google";
import Script from "next/script";

import MaintenanceOverlay from "@/components/MaintenanceOverlay";
import type { Metadata, Viewport } from "next";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import { ErrorBoundary } from "@/components/ErrorBoundary";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  weight: ["600", "700", "800"],
  variable: "--font-jakarta",
  display: "swap",
});
const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
  display: "swap",
});
const maname = Maname({
  subsets: ["sinhala"],
  weight: ["400"],
  variable: "--font-maname",
  display: "swap",
  preload: false,
});
const notoSerifSinhala = Noto_Serif_Sinhala({
  subsets: ["sinhala"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-noto-si",
  display: "swap",
  preload: false,
});
const notoSerifTamil = Noto_Serif_Tamil({
  subsets: ["tamil"],
  weight: ["600", "700"],
  variable: "--font-noto-ta-serif",
  display: "swap",
  preload: false,
});
const hindMadurai = Hind_Madurai({
  subsets: ["tamil"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-hind-ta",
  display: "swap",
  preload: false,
});

const SITE_URL = "https://govguide.app";

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  verification: {
    google: [
      "mbyv-OE6CH0rF-wGzQxCyEZENpz3hM9s7s3ieY0VDIs",
      "Citw3gyfzFSrUJBzo0-U12hOx7XUHhuNiMcuTIc0Vwc",
    ],
    other: {
      "google-adsense-account": "ca-pub-1002108443793677",
    },
  },
  title: {
    default:
      "GovGuide LK — Sri Lankan Government Service, Form & Document Checklist Guide",
    template: "%s | GovGuide LK",
  },
  description:
    "GovGuide LK is Sri Lanka's free trilingual AI-powered public service guide in English, Sinhala, and Tamil. Find verified .gov.lk document checklists, fees, forms, and office locations for NIC, Passport, Driving License, Birth Certificate, Police Clearance, Divisional Secretariat, Postal Codes, Holidays, and 1919 GIC support.",
  applicationName: "GovGuide LK",
  alternates: {
    canonical: `${SITE_URL}/`,
  },
  icons: {
    icon: [
      { url: "/app-icon-192.png", type: "image/png", sizes: "192x192" },
      { url: "/app-icon-512.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: "/app-icon-192.png",
    apple: [{ url: "/app-icon-192.png", sizes: "192x192", type: "image/png" }],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
      "max-video-preview": -1,
    },
  },
  keywords: [
    "GovGuide",
    "GovGuide LK",
    "GovGuide SL",
    "GovGuide Sri Lanka",
    "Sri Lanka government services",
    "Sri Lanka government forms",
    "Sri Lanka public service guide",
    "Sri Lanka citizen guide",
    "gov.lk guide",
    "gic.gov.lk",
    "1919 government information center Sri Lanka",
    "NIC application Sri Lanka",
    "National Identity Card Sri Lanka documents",
    "DRP Sri Lanka NIC status",
    "new NIC required documents Sri Lanka",
    "lost NIC replacement Sri Lanka",
    "birth certificate certified copy Sri Lanka",
    "marriage certificate Sri Lanka registration",
    "death certificate Sri Lanka",
    "Registrar General Department Sri Lanka",
    "Sri Lanka passport documents",
    "Sri Lanka passport renewal online",
    "one day passport service Sri Lanka",
    "Department of Immigration and Emigration Sri Lanka",
    "all countries passport Sri Lanka fees",
    "dual citizenship Sri Lanka application",
    "driving license renewal Sri Lanka",
    "new driving license Sri Lanka documents",
    "DMT Sri Lanka appointment",
    "Werahera driving license",
    "NTMI medical certificate Sri Lanka",
    "vehicle revenue license Sri Lanka online",
    "vehicle transfer ownership Sri Lanka",
    "police clearance certificate Sri Lanka online",
    "Grama Niladhari certificate Sri Lanka",
    "character certificate Sri Lanka",
    "affidavit format Sri Lanka",
    "EPF ETF balance check Sri Lanka",
    "Aswesuma welfare Sri Lanka",
    "Samurdhi Sri Lanka",
    "Divisional Secretariat offices Sri Lanka",
    "DS office near me Sri Lanka",
    "Sri Lanka postal codes",
    "Sri Lanka post code finder",
    "Sri Lanka public holidays",
    "Poya days Sri Lanka",
    "mercantile holidays Sri Lanka",
    "government gazette Sri Lanka",
    "රාජ්‍ය සේවා ශ්‍රී ලංකා",
    "රාජ්‍ය සේවා මාර්ගෝපදේශය",
    "ජාතික හැඳුනුම්පත ලබා ගැනීම",
    "විදේශ ගමන් බලපත්‍රය අයදුම් කිරීම",
    "එක්දින පාස්පෝට් සේවාව",
    "රියදුරු බලපත්‍රය අලුත් කිරීම",
    "උප්පැන්න සහතික පිටපත්",
    "පොලිස් නිෂ්කාශන වාර්තාව",
    "ග්‍රාම නිලධාරී සහතිකය",
    "ප්‍රාදේශීය ලේකම් කාර්යාල",
    "තැපැල් කේත ශ්‍රී ලංකා",
    "රජයේ නිවාඩු දින",
    "රාජ්‍ය තොරතුරු කේන්ද්‍රය 1919",
    "இலங்கை அரச சேவைகள்",
    "தேசிய அடையாள அட்டை இலங்கை",
    "இலங்கை கடவுச்சீட்டு விண்ணப்பம்",
    "சாரதி அனுமதிப்பத்திரம் புதுப்பித்தல்",
    "பிறப்புச் சான்றிதழ் பிரதி",
    "பொலிஸ் நற்சான்றிதழ்",
    "பிரதேச செயலகம் இலங்கை",
    "இலங்கை அஞ்சல் குறியீடுகள்",
    "இலங்கை அரச விடுமுறை நாட்கள்",
  ],
  manifest: "/manifest.json",
  openGraph: {
    title: "GovGuide LK — Sri Lankan Government Service & Form Guide",
    description:
      "Step-by-step document checklists, official .gov.lk portals, fee breakdowns, DS offices, Postal Codes, Holidays, and AI assistant in Sinhala, Tamil, and English.",
    url: `${SITE_URL}/`,
    siteName: "GovGuide LK",
    images: [
      {
        url: "/app-icon-512.png",
        width: 512,
        height: 512,
        alt: "GovGuide LK Logo",
      },
    ],
    type: "website",
    locale: "en_LK",
  },
  twitter: {
    card: "summary",
    title: "GovGuide LK — Sri Lankan Government Service & Form Guide",
    description:
      "Verified .gov.lk checklists, fees, forms & AI assistance for Sri Lankan citizens in English, Sinhala & Tamil.",
    images: ["/app-icon-512.png"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#8D153A",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-lang="en"
      suppressHydrationWarning
      className={`${jakarta.variable} ${inter.variable} ${maname.variable} ${notoSerifSinhala.variable} ${notoSerifTamil.variable} ${hindMadurai.variable}`}
    >
      <head>
        <script
          dangerouslySetInnerHTML={{
            __html: `(function(){try{var t=localStorage.getItem('govguide-theme');if(t==='dark'){document.documentElement.classList.add('dark');}else{document.documentElement.classList.remove('dark');}}catch(e){}})();`,
          }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{
            __html: JSON.stringify({
              "@context": "https://schema.org",
              "@graph": [
                {
                  "@type": "WebSite",
                  "@id": `${SITE_URL}/#website`,
                  name: "GovGuide LK",
                  alternateName: ["GovGuide", "GovGuide Sri Lanka", "GovGuide SL"],
                  url: `${SITE_URL}/`,
                  inLanguage: ["en", "si", "ta"],
                },
                {
                  "@type": "Organization",
                  "@id": `${SITE_URL}/#organization`,
                  name: "GovGuide LK",
                  url: `${SITE_URL}/`,
                  logo: {
                    "@type": "ImageObject",
                    url: `${SITE_URL}/app-icon-512.png`,
                    width: 512,
                    height: 512,
                  },
                },
                {
                  "@type": "WebApplication",
                  name: "GovGuide LK",
                  url: `${SITE_URL}/`,
                  applicationCategory: "CitizenUtilityApplication",
                  operatingSystem: "Web, Android",
                  inLanguage: ["en", "si", "ta"],
                  areaServed: {
                    "@type": "Country",
                    name: "Sri Lanka",
                  },
                  description:
                    "Sri Lanka Citizen Guide for government services, NIC, Passport, Driving License, Birth Certificate, Police Clearance, DS Offices, Postal Codes, Public Holidays, and official .gov.lk portals in Sinhala, Tamil, and English.",
                },
              ],
            }),
          }}
        />
      </head>
      <body
        suppressHydrationWarning
        className="relative min-h-screen bg-[#FAF9F6] text-zinc-900 antialiased dark:bg-[#0B0F19] dark:text-zinc-100"
      >
        <AnimatedBackground />
        <ErrorBoundary>{children}</ErrorBoundary>
        <MaintenanceOverlay />
        <Script
          id="adsense-init"
          async
          strategy="lazyOnload"
          src="https://googlesyndication.com"
          crossOrigin="anonymous"
        />
      </body>
    </html>
  );
}
