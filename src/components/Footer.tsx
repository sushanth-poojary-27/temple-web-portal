"use client";

import { useState, useEffect, useRef, type MouseEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { ArrowUpRight, Mail, MapPin, Phone } from "lucide-react";
import { siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import SocialIcon from "@/components/SocialIcon";
import {
  TEMPLE_EMAIL_MAILTO,
  TEMPLE_GMAIL_COMPOSE_URL,
  copyTextSafe,
  isMobileOrTouchDevice,
} from "@/lib/emailAction";

const COMPACT_FOOTER_LINKS = [
  {
    href: "/#about",
    label: "About Temple & Trust",
    labelKn: "ಕ್ಷೇತ್ರ ಪರಿಚಯ ಮತ್ತು ಟ್ರಸ್ಟ್",
  },
  {
    href: "/#committee",
    label: "Managing Committee",
    labelKn: "ವ್ಯವಸ್ಥಾಪನಾ ಸಮಿತಿ",
  },
  {
    href: "/#events",
    label: "Festival & Events",
    labelKn: "ಉತ್ಸವ ಮತ್ತು ಕಾರ್ಯಕ್ರಮ",
  },
  {
    href: "/gallery",
    label: "Gallery",
    labelKn: "ಚಿತ್ರ ಸಂಗ್ರಹ",
  },
  {
    href: "/#donate",
    label: "Seva & Donation",
    labelKn: "ಸೇವೆ ಮತ್ತು ದೇಣಿಗೆ",
  },
  {
    href: "/#contact",
    label: "Contact Us & Location",
    labelKn: "ಸಂಪರ್ಕಿಸಿ ಮತ್ತು ಸ್ಥಳ",
  },
];

function SacredFooterFiligree({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 180 180"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="90"
        cy="90"
        r="78"
        stroke="#F0AE3B"
        strokeWidth="1.2"
        strokeDasharray="5 4"
      />
      <circle cx="90" cy="90" r="56" stroke="#F0AE3B" strokeWidth="1.1" />
      <circle cx="90" cy="90" r="34" stroke="#F0AE3B" strokeWidth="1" />
      <path
        d="M90 12 C100 44 100 68 90 90 C80 68 80 44 90 12 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M90 168 C100 136 100 112 90 90 C80 112 80 136 90 168 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M12 90 C44 80 68 80 90 90 C68 100 44 100 12 90 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M168 90 C136 80 112 80 90 90 C112 100 136 100 168 90 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M35 35 C59 53 75 71 90 90 C71 75 53 59 35 35 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M145 35 C127 59 109 75 90 90 C105 71 121 53 145 35 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M35 145 C53 121 71 105 90 90 C75 109 59 127 35 145 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M145 145 C121 127 105 109 90 90 C109 105 127 121 145 145 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
    </svg>
  );
}

export default function Footer() {
  const { t } = useLanguage();
  const [currentYear, setCurrentYear] = useState(2026);
  const [footerEmailStatus, setFooterEmailStatus] = useState(false);
  const emailTimerRef = useRef<number | null>(null);

  useEffect(() => {
    const timerId = window.setTimeout(() => {
      setCurrentYear(new Date().getFullYear());
    }, 0);
    return () => {
      window.clearTimeout(timerId);
      if (emailTimerRef.current !== null) {
        window.clearTimeout(emailTimerRef.current);
      }
    };
  }, []);

  const handleFooterEmailClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isMobileOrTouchDevice()) {
      return;
    }

    e.preventDefault();
    window.open(TEMPLE_GMAIL_COMPOSE_URL, "_blank", "noopener,noreferrer");
    void copyTextSafe(siteData.contact.emailDisplay);

    setFooterEmailStatus(true);
    if (emailTimerRef.current !== null) {
      window.clearTimeout(emailTimerRef.current);
    }
    emailTimerRef.current = window.setTimeout(() => {
      emailTimerRef.current = null;
      setFooterEmailStatus(false);
    }, 3500);
  };

  return (
    <footer className="relative overflow-hidden bg-gradient-to-r from-[#6A0D01]/90 via-[#7A1608]/85 to-[#6A0D01]/90 text-[#FFFDF8] border-t border-[#F0AE3B]/50 mt-auto">
      {/* Subtle low-opacity edge mandala filigree matching SectionDividerBanner */}
      <SacredFooterFiligree className="pointer-events-none select-none opacity-15 absolute -left-16 -bottom-16 w-44 h-44 sm:w-52 sm:h-52" />
      <SacredFooterFiligree className="pointer-events-none select-none opacity-15 absolute -right-16 -top-16 w-44 h-44 sm:w-52 sm:h-52" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-20 md:pb-6">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-7 sm:gap-8">
          {/* Column 1: Temple Name, Regd. Trust 2008 & Ullur Address + Google Maps Link */}
          <div className="min-w-0 space-y-3.5">
            <div className="flex items-center gap-3 min-w-0">
              <div className="relative w-12 h-12 rounded-full overflow-hidden border-2 border-[#F0AE3B] bg-white shrink-0">
                <Image
                  src={siteData.assets.logo}
                  alt={t(
                    `${siteData.trustName} Logo`,
                    `${siteData.trustNameKn} ಲಾಂಛನ`
                  )}
                  fill
                  sizes="48px"
                  className="object-contain p-0.5"
                />
              </div>
              <div className="min-w-0">
                <h2 className="text-base font-bold text-white leading-snug break-words">
                  {t(siteData.shortName, siteData.shortNameKn)}
                </h2>
                <p className="text-xs text-[#F0AE3B] font-semibold break-words">
                  {t(siteData.registrationNo, siteData.registrationNoKn)}
                </p>
              </div>
            </div>

            <div className="space-y-2 text-sm text-[#FFFDF8]/90">
              <p className="flex items-start gap-2 min-w-0 leading-relaxed">
                <MapPin className="w-4 h-4 text-[#F0AE3B] shrink-0 mt-1" />
                <span className="min-w-0 break-words">
                  {t(siteData.fullAddress, siteData.fullAddressKn)}
                </span>
              </p>

              <a
                href={siteData.contact.googleMapsDirectionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-xs font-bold text-[#F0AE3B] hover:text-white underline underline-offset-4 transition-colors"
              >
                <span>
                  {t("View on Google Maps", "ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ನೋಡಿ")}
                </span>
                <ArrowUpRight className="w-3.5 h-3.5 shrink-0" />
              </a>
            </div>
          </div>

          {/* Column 2: Compact Quick Links matching the 6 Core Sections */}
          <div className="min-w-0 space-y-3">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F0AE3B]">
              {t("Quick Links", "ಪ್ರಮುಖ ಕೊಂಡಿಗಳು")}
            </h3>
            <ul className="grid grid-cols-2 md:grid-cols-1 lg:grid-cols-2 gap-x-4 gap-y-1 text-sm">
              {COMPACT_FOOTER_LINKS.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="inline-flex items-center min-h-[38px] sm:min-h-[32px] py-1 text-[#FFFDF8]/90 hover:text-[#F0AE3B] transition-colors duration-200 leading-snug"
                  >
                    {t(item.label, item.labelKn)}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          {/* Column 3: Direct Contact & Social Links */}
          <div className="min-w-0 space-y-3.5">
            <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F0AE3B]">
              {t("Direct Contact & Social", "ನೇರ ಸಂಪರ್ಕ ಮತ್ತು ಸಾಮಾಜಿಕ")}
            </h3>

            <div className="space-y-2 text-sm text-[#FFFDF8]/90">
              <p className="flex items-center gap-2 min-w-0">
                <Phone className="w-4 h-4 text-[#F0AE3B] shrink-0" />
                <a
                  href={siteData.contact.phoneHref}
                  className="hover:text-[#F0AE3B] underline underline-offset-2 transition-colors font-medium"
                >
                  {t(
                    siteData.contact.phoneDisplay,
                    siteData.contact.phoneDisplayKn
                  )}
                </a>
              </p>

              <p className="flex items-center gap-2 min-w-0 text-xs sm:text-sm">
                <Mail className="w-4 h-4 text-[#F0AE3B] shrink-0" />
                <a
                  href={TEMPLE_EMAIL_MAILTO}
                  onClick={handleFooterEmailClick}
                  className="hover:text-[#F0AE3B] underline underline-offset-2 break-all transition-colors"
                >
                  {siteData.contact.emailDisplay}
                </a>
              </p>
              {footerEmailStatus && (
                <p
                  role="status"
                  aria-live="polite"
                  className="text-[11px] font-semibold text-[#F0AE3B]"
                >
                  {t(
                    "Email copied — opening Gmail...",
                    "ಇಮೇಲ್ ನಕಲಿಸಲಾಗಿದೆ — Gmail ತೆರೆಯಲಾಗುತ್ತಿದೆ..."
                  )}
                </p>
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 pt-1">
              {siteData.socialLinks.map((item) => (
                <a
                  key={item.id}
                  href={item.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(
                    `Follow ${siteData.shortName} on ${item.label}`,
                    `${siteData.shortNameKn} ${item.labelKn} ಪುಟಕ್ಕೆ ಭೇಟಿ ನೀಡಿ`
                  )}
                  className="inline-flex items-center gap-1.5 min-h-[36px] px-3 rounded-full bg-[#520a01] hover:bg-[#F0AE3B] text-[#FFFDF8] hover:text-[#1C1C1C] border border-[#F0AE3B]/50 text-xs font-semibold transition-colors"
                >
                  <SocialIcon platform={item.id} className="w-3.5 h-3.5 shrink-0" />
                  <span>{t(item.label, item.labelKn)}</span>
                </a>
              ))}
            </div>
          </div>
        </div>

        {/* Compact Bottom Copyright Bar */}
        <div className="mt-8 pt-5 border-t border-[#F0AE3B]/30 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-[#FFFDF8]/80 text-center sm:text-left leading-relaxed">
          <div className="space-y-1">
            <p>
              © {currentYear} {t(siteData.trustName, siteData.trustNameKn)}.{" "}
              {t("All rights reserved.", "ಎಲ್ಲಾ ಹಕ್ಕುಗಳನ್ನು ಕಾಯ್ದಿರಿಸಲಾಗಿದೆ.")}
            </p>
            <p>
              <Link
                href="/credits"
                className="text-[11px] sm:text-xs text-[#FFFDF8]/80 hover:text-[#F0AE3B] hover:underline underline-offset-4 transition-colors"
              >
                {t(
                  "Website & Digital Contributor: Sushanth Poojary",
                  "ವೆಬ್‌ಸೈಟ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಕೊಡುಗೆ: ಸುಶಾಂತ್ ಪೂಜಾರಿ"
                )}
              </Link>
            </p>
          </div>
          <p className="text-[#F0AE3B]/90">
            {t("Regd. Trust 2008 • Ullur", "ನೋಂದಾಯಿತ ಟ್ರಸ್ಟ್ 2008 • ಉಳ್ಳೂರು")}
          </p>
        </div>
      </div>
    </footer>
  );
}
