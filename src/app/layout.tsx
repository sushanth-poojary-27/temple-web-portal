import type { Metadata } from "next";
import { Geist, Geist_Mono, Noto_Sans_Kannada } from "next/font/google";
import { Analytics } from "@vercel/analytics/next";
import "./globals.css";
import { SITE_URL, createSocialMetadata } from "@/lib/siteConfig";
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

const rootTitle = "Shri Durgaparameshwari Sannidhana (Regd.), Ullur";
const rootDescription =
  "Official portal of Shri Durgaparameshwari Sannidhana (Regd.), Ullur, Udupi - 574119. Seva bookings, timings, festivals, gallery & updates.";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.shridurgaparameshwariullur.org.in"),
  title: rootTitle,
  description: rootDescription,
  keywords: [
    "Shri Durgaparameshwari Sannidhana",
    "Ullur Temple",
    "Udupi Temple",
    "Yellur",
    "Online Seva Booking",
    "Vidyanidhi Education Trust",
    "Varshika Utsava",
    "Sharannavaratri",
    "ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಸನ್ನಿಧಾನ ಉಳ್ಳೂರು",
  ],
  alternates: {
    canonical: "/",
  },
  icons: {
    icon: [
      { url: "/favicon.ico", sizes: "any" },
      { url: "/icon.png", type: "image/png", sizes: "512x512" },
    ],
    shortcut: ["/favicon.ico"],
    apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
  },
  ...createSocialMetadata({
    title: rootTitle,
    description: rootDescription,
    url: SITE_URL,
  }),
};

const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Shri Durgaparameshwari Sannidhana (Regd.), Ullur",
  alternateName: [
    "Shri Durga Parameshwari Sannidhana Ullur",
    "Shree Durgaparameshwari Sannidhana",
  ],
  url: SITE_URL,
  contributor: {
    "@type": "Person",
    name: "Sushanth Poojary",
    jobTitle: "Website & Digital Contributor",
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
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(websiteJsonLd) }}
        />
        <MotionProvider>
          <LanguageProvider>
            <ScrollToTop />
            {children}
            <FloatingLanguageSwitcher />
          </LanguageProvider>
        </MotionProvider>
        <Analytics />
      </body>
    </html>
  );
}
