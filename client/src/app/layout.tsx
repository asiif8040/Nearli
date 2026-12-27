import type { Metadata, Viewport } from "next";
import { Plus_Jakarta_Sans, Inter } from "next/font/google";
import { MotionConfig } from "framer-motion";
import "./globals.css";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { RoomSessionProvider } from "@/components/room/RoomSessionContext";
import { AuthProvider } from "@/components/auth/AuthContext";
import { LoveMeter } from "@/components/love-meter/LoveMeter";
import { getSiteUrl } from "@/lib/utils";

const grotesk = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-grotesk",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const siteUrl = getSiteUrl();

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl),
  title: {
    default: "NEARLI — Distance fades. Moments stay.",
    template: "%s | NEARLI",
  },
  description:
    "Your own little world to play, connect and create memories together. Long distance relationship games, virtual date ideas, and private rooms for couples and friends.",
  keywords: [
    "long distance relationship games",
    "online games for couples",
    "virtual date ideas",
    "games for long distance friends",
    "online games for two",
    "things to do together online",
    "couple activities online",
    "NEARLI",
  ],
  openGraph: {
    type: "website",
    locale: "en_US",
    url: siteUrl,
    siteName: "NEARLI",
    title: "NEARLI — Distance fades. Moments stay.",
    description:
      "Play, connect, and create memories together in a private digital space built for two.",
  },
  twitter: {
    card: "summary_large_image",
    title: "NEARLI — Distance fades. Moments stay.",
    description:
      "Long distance relationship games, virtual dates, and shared memories for two.",
  },
  robots: {
    index: true,
    follow: true,
  },
};

export const viewport: Viewport = {
  themeColor: "#F7F3ED",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en" className={`${grotesk.variable} ${inter.variable}`}>
      <body className="min-h-screen flex flex-col bg-warm-ivory text-espresso font-sans antialiased">
        <MotionConfig reducedMotion="user">
          <AuthProvider>
            <RoomSessionProvider>
              <Header />
              <main className="flex-1">{children}</main>
              <Footer />
              <LoveMeter />
            </RoomSessionProvider>
          </AuthProvider>
        </MotionConfig>
      </body>
    </html>
  );
}
