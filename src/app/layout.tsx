import type { Metadata, Viewport } from "next";
import { AnimatedBackground } from "@/components/AnimatedBackground";
import "./globals.css";

export const metadata: Metadata = {
  title: "GovGuide SL — Sri Lankan Government Service & Form Guide",
  description:
    "Trilingual AI-powered Sri Lankan public service guide in English, Sinhala, and Tamil with verified .gov.lk checklists and 1919 GIC support.",
  manifest: "/manifest.json",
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
    <html lang="en" suppressHydrationWarning>
      <head>
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link
          rel="preconnect"
          href="https://fonts.gstatic.com"
          crossOrigin="anonymous"
        />
        <link
          href="https://fonts.googleapis.com/css2?family=Noto+Sans+Sinhala:wght@400;500;600;700&family=Noto+Sans+Tamil:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
          rel="stylesheet"
        />
      </head>
      <body
        suppressHydrationWarning
        className="relative min-h-screen bg-transparent text-slate-900"
        style={{
          fontFamily:
            "'Plus Jakarta Sans', 'Noto Sans Sinhala', 'Noto Sans Tamil', system-ui, -apple-system, sans-serif",
        }}
      >
        <AnimatedBackground />
        {children}
      </body>
    </html>
  );
}
