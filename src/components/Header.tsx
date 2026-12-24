"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Menu, X, Languages } from "lucide-react";
import { siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";

const MARQUEE_REPEAT_COUNT = [0, 1, 2, 3] as const;

export default function Header() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { language, toggleLanguage, t } = useLanguage();
  const announcementText = t(
    siteData.announcementBar,
    siteData.announcementBarKn
  );

  return (
    <header className="sticky top-0 z-50 w-full bg-[#FFFDF8]/95 backdrop-blur-xs border-b border-[#E5D3A3] text-[#6A0D01] shadow-sm">
      {/* Top announcement bar with seamless zero-gap dual-track continuous marquee */}
      <div className="w-full max-w-full overflow-hidden bg-[#6A0D01] text-[#FFFDF8] text-xs py-1.5 leading-relaxed [@media(max-height:500px)]:hidden">
        <div className="flex w-max will-change-transform animate-temple-marquee">
          {/* Primary Track (4 symmetric items > 2200px; items 2-4 aria-hidden so screen readers announce once) */}
          <div className="flex shrink-0 items-center">
            {MARQUEE_REPEAT_COUNT.map((idx) => (
              <span
                key={`marquee-primary-${idx}`}
                aria-hidden={idx > 0 ? "true" : undefined}
                className="inline-flex shrink-0 items-center whitespace-nowrap px-10 font-medium tracking-wide"
              >
                {announcementText}
              </span>
            ))}
          </div>

          {/* Identical Duplicate Track for seamless -50% loop reset */}
          <div aria-hidden="true" className="flex shrink-0 items-center">
            {MARQUEE_REPEAT_COUNT.map((idx) => (
              <span
                key={`marquee-duplicate-${idx}`}
                className="inline-flex shrink-0 items-center whitespace-nowrap px-10 font-medium tracking-wide"
              >
                {announcementText}
              </span>
            ))}
          </div>
        </div>
      </div>

      {/* Main warm Ivory navigation bar with Maroon typography */}
      <div className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between min-h-[4.75rem] sm:min-h-[5rem] py-2 gap-2 sm:gap-3 [@media(max-height:500px)]:min-h-0 [@media(max-height:500px)]:py-1.5">
          {/* Gold-ringed Brand Emblem & Trust Name */}
          <Link
            href="/"
            className="flex items-center gap-2.5 sm:gap-3 group focus:outline-none flex-1 min-w-0 min-h-[44px] [@media(max-height:500px)]:min-h-[36px]"
          >
            <div className="relative w-10 h-10 sm:w-14 sm:h-14 [@media(max-height:500px)]:w-8 [@media(max-height:500px)]:h-8 rounded-full overflow-hidden border-2 border-[#F0AE3B] bg-white shrink-0 shadow-sm">
              <Image
                src={siteData.assets.logo}
                alt={t(
                  `${siteData.trustName} Logo`,
                  `${siteData.trustNameKn} ಲಾಂಛನ`
                )}
                fill
                sizes="56px"
                className="object-contain p-0.5"
                priority
              />
            </div>
            <div className="flex flex-col min-w-0">
              <span className="text-[13px] sm:text-lg md:text-xl font-bold text-[#6A0D01] leading-tight py-0.5 group-hover:text-[#9A6B16] transition-colors duration-200 break-words sm:truncate">
                {t(siteData.shortName, siteData.shortNameKn)}
              </span>
              <span className="text-[11px] sm:text-sm text-[#7A4B1E] font-medium leading-snug truncate [@media(max-height:500px)]:hidden">
                {t(
                  `Ullur, Karnataka (${siteData.registrationNo})`,
                  `ಉಳ್ಳೂರು, ಕರ್ನಾಟಕ (${siteData.registrationNoKn})`
                )}
              </span>
            </div>
          </Link>

          {/* Desktop Navigation Links & Gold Language Switcher */}
          <nav
            aria-label={t("Main Navigation", "ಮುಖ್ಯ ಸಂಚಾರ ಪಟ್ಟಿ")}
            className="hidden lg:flex items-center gap-4 xl:gap-5"
          >
            {siteData.navigation.map((item) => (
              <Link
                key={item.href}
                href={item.href}
                className="relative text-sm font-semibold text-[#6A0D01] hover:text-[#9A6B16] transition-colors duration-200 py-2 leading-snug whitespace-nowrap after:absolute after:bottom-1 after:left-0 after:h-[2px] after:w-0 hover:after:w-full after:bg-[#F0AE3B] after:transition-all"
              >
                {t(item.label, item.labelKn)}
              </Link>
            ))}

            {/* Desktop Kannada / English Pill */}
            <button
              type="button"
              onClick={toggleLanguage}
              aria-label={
                language === "en" ? "Read in Kannada" : "Read in English"
              }
              className="btn-temple-pill bg-[#F0AE3B] hover:bg-[#e09d28] text-[#1C1C1C] border border-[#6A0D01]/30 font-bold shadow-xs shrink-0 cursor-pointer whitespace-nowrap [@media(max-height:500px)]:min-h-[34px] [@media(max-height:500px)]:py-1"
            >
              <Languages className="w-3.5 h-3.5 shrink-0" />
              <span>{language === "en" ? "ಅ/A ಕನ್ನಡ" : "ಅ/A English"}</span>
            </button>
          </nav>

          {/* Mobile & Tablet Hamburger Button Only (language toggle lives inside opened menu) */}
          <div className="flex lg:hidden items-center shrink-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              className="inline-flex items-center justify-center min-h-[44px] min-w-[44px] p-2 rounded-xl border border-[#E5D3A3] bg-[#FFFDF8] text-[#6A0D01] hover:bg-[#FFF6DC] active:scale-[0.98] transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#F0AE3B] cursor-pointer [@media(max-height:500px)]:min-h-[36px] [@media(max-height:500px)]:min-w-[36px] [@media(max-height:500px)]:p-1.5"
              aria-expanded={mobileMenuOpen}
              aria-label={t(
                "Toggle navigation menu",
                "ಮೆನು ತೆರೆಯಿರಿ / ಮುಚ್ಚಿರಿ"
              )}
            >
              {mobileMenuOpen ? (
                <X className="w-6 h-6 [@media(max-height:500px)]:w-5 [@media(max-height:500px)]:h-5" />
              ) : (
                <Menu className="w-6 h-6 [@media(max-height:500px)]:w-5 [@media(max-height:500px)]:h-5" />
              )}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile Drawer Menu — header row with synced language toggle + close X, followed by links */}
      {mobileMenuOpen && (
        <nav
          aria-label={t("Mobile Navigation", "ಮೊಬೈಲ್ ಸಂಚಾರ ಪಟ್ಟಿ")}
          className="lg:hidden bg-[#FFFDF8] border-t border-[#E5D3A3] px-4 pt-3 pb-5 space-y-1 shadow-lg max-h-[calc(100dvh-4.5rem)] overflow-y-auto"
        >
          <div className="flex items-center justify-between gap-2 pb-2.5 mb-1.5 border-b border-[#E5D3A3]">
            <span className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#6A0D01] truncate min-w-0">
              {t("Menu", "ಮೆನು")}
            </span>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleLanguage}
                aria-label={
                  language === "en" ? "Read in Kannada" : "Read in English"
                }
                className="inline-flex items-center justify-center gap-1.5 min-h-[38px] rounded-full bg-[#F0AE3B] hover:bg-[#e09d28] px-3 py-1.5 text-xs font-bold text-[#1C1C1C] border border-[#6A0D01]/30 shadow-xs active:scale-[0.98] transition duration-200 cursor-pointer leading-snug whitespace-nowrap shrink-0"
              >
                <Languages className="w-3.5 h-3.5 shrink-0" />
                <span>{language === "en" ? "ಅ/A ಕನ್ನಡ" : "ಅ/A English"}</span>
              </button>

              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                aria-label={t("Close navigation menu", "ಮೆನು ಮುಚ್ಚಿರಿ")}
                className="inline-flex items-center justify-center min-h-[38px] min-w-[38px] p-1.5 rounded-xl border border-[#E5D3A3] bg-[#FFFDF8] text-[#6A0D01] hover:bg-[#FFF6DC] active:scale-[0.98] transition duration-200 focus:outline-none focus:ring-2 focus:ring-[#F0AE3B] cursor-pointer shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {siteData.navigation.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center min-h-[44px] rounded-xl px-3.5 py-2.5 text-base font-semibold text-[#6A0D01] hover:bg-[#FFF6DC] hover:text-[#1C1C1C] transition-colors duration-200 leading-relaxed"
            >
              {t(item.label, item.labelKn)}
            </Link>
          ))}
        </nav>
      )}
    </header>
  );
}
