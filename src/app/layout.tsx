import type { Metadata, Viewport } from "next";
import { Fraunces, Plus_Jakarta_Sans } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getSiteUrl } from "@/lib/utils";

const fraunces = Fraunces({
  subsets: ["latin"],
  variable: "--font-fraunces",
  display: "swap",
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NEARLI — Feel closer, wherever life takes you",
    template: "%s | NEARLI",
  },
  description:
    "Two people. One little world. Play games, talk, capture shared memories, and spend meaningful time together — crafted for couples and friends across any distance.",
  keywords: [
    "online games for couples",
    "long distance relationship games",
    "virtual date ideas",
    "games for two",
    "games for long distance friends",
    "online photobooth for couples",
    "NEARLI",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "NEARLI",
    title: "NEARLI — Feel closer, wherever life takes you",
    description:
      "Play, laugh, create memories, and spend meaningful time together in a private digital space built for two.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEARLI — Feel closer, wherever life takes you",
    description:
      "Two people. One little world. Private rooms, games, virtual dates, and shared memories.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#FAF7F2",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${fraunces.variable} ${plusJakarta.variable}`}>
      <body className="min-h-screen flex flex-col bg-ivory text-ink font-sans antialiased">
        <MotionConfig reducedMotion="user">
          <Header />
          <main className="flex-1">{children}</main>
          <Footer />
        </MotionConfig>
      </body>
    </html>
  );
}
