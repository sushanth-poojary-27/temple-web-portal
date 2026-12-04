import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Kannada } from "next/font/google";
import "./globals.css";
import { siteData } from "@/data/siteData";
import { LanguageProvider } from "@/context/LanguageContext";
import FloatingLanguageSwitcher from "@/components/FloatingLanguageSwitcher";
import MotionProvider from "@/components/MotionProvider";
import ScrollToTop from "@/components/ScrollToTop";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const notoSansKannada = Noto_Sans_Kannada({
  variable: "--font-kannada",
  subsets: ["kannada"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: siteData.trustName,
  description: `Official web portal of ${siteData.trustName}, ${siteData.fullAddress}`,
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  openGraph: {
    title: siteData.trustName,
    description: `Official web portal of ${siteData.trustName}, ${siteData.fullAddress}`,
    images: [
      {
        url: "/assets/website-assets/first-temple-2008.png",
        alt: "Shri Durga Parameshwari Sannidhana, Ullur",
      },
    ],
  },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${geistSans.variable} ${geistMono.variable} ${notoSansKannada.variable} h-full antialiased motion-safe:scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-[#F5EED1] text-[#1C1C1C] overflow-x-clip">
        <MotionProvider>
          <LanguageProvider>
            <ScrollToTop />
            {children}
            <FloatingLanguageSwitcher />
          </LanguageProvider>
        </MotionProvider>
      </body>
    </html>
  );
}
