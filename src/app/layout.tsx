import type { Metadata, Viewport } from "next";
import Script from "next/script";
import "./globals.css";
import { I18nProvider } from "@/lib/i18n";
import { StoreProvider } from "@/lib/store";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

export const metadata: Metadata = {
  metadataBase: new URL("https://humanity-os.psyverse.fun"),
  title: "Humanity OS — Operating System for Cognition, Decisions & Civilization | 人类操作系统",
  description:
    "A unified computational substrate that models human thinking, decisions, and civilization. Seven integrated subsystems sharing one world model.",
  keywords: [
    "humanity os",
    "operating system for civilization",
    "cognition simulator",
    "decision engine",
    "ethics engine",
    "knowledge graph",
    "civilization simulator",
    "mind arena",
    "AI vs human reasoning",
    "psyverse",
    "人类操作系统",
    "文明模拟器",
    "认知系统",
  ],
  authors: [{ name: "Gewenbo", url: "https://psyverse.fun" }],
  alternates: {
    canonical: "/",
    languages: {
      en: "/",
      "zh-CN": "/",
      "x-default": "/",
    },
  },
  openGraph: {
    images: [{ url: "/opengraph-image.png", width: 1200, height: 630, alt: "Humanity OS · 人类操作系统" }],
    title: "Humanity OS — Operating System for Cognition, Decisions & Civilization",
    description:
      "Unified computational substrate. Seven subsystems share one world model. Simulate civilization. Train cognition. Audit ethics.",
    url: "https://humanity-os.psyverse.fun/",
    siteName: "Psyverse",
    type: "website",
    locale: "en_US",
    alternateLocale: ["zh_CN"],
  },
  twitter: {
    images: ["/twitter-image.png"],
    card: "summary_large_image",
    title: "Humanity OS",
    description: "An operating system for human cognition, decisions, and civilization.",
  },
  robots: { index: true, follow: true },
  other: { "theme-color": "#7cf6c8" },
};

export const viewport: Viewport = {
  themeColor: "#070809",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body className="min-h-screen bg-bg text-ink">
        <I18nProvider>
          <StoreProvider>
            <Header />
            <main className="px-3 md:px-4 py-4 md:py-6 max-w-[1480px] mx-auto">{children}</main>
            <Footer />
          </StoreProvider>
        </I18nProvider>
        <Script
          src="https://analytics-dashboard-two-blue.vercel.app/tracker.js"
          strategy="afterInteractive"
        />
      </body>
    </html>
  );
}
