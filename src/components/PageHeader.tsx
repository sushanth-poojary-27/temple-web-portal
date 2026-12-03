"use client";

import type { ReactNode } from "react";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";

export interface PageHeaderProps {
  titleEn: string;
  titleKn: string;
  subtitleEn?: string;
  subtitleKn?: string;
  eyebrowEn?: string;
  eyebrowKn?: string;
  badge?: ReactNode;
  backHref?: string;
  backLabelEn?: string;
  backLabelKn?: string;
  actions?: ReactNode;
}

function HangingBrassLamp({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 140"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Hanging brass chain */}
      <line
        x1="32"
        y1="0"
        x2="32"
        y2="46"
        stroke="#F0AE3B"
        strokeWidth="2"
        strokeDasharray="4 3"
        strokeOpacity="0.7"
      />
      <circle cx="32" cy="50" r="3.5" fill="#F0AE3B" fillOpacity="0.85" />
      {/* Lamp canopy */}
      <path
        d="M22 60 C26 53 38 53 42 60 Z"
        fill="#F0AE3B"
        fillOpacity="0.85"
      />
      {/* Central stem */}
      <line
        x1="32"
        y1="60"
        x2="32"
        y2="82"
        stroke="#F0AE3B"
        strokeWidth="2.5"
        strokeOpacity="0.85"
      />
      {/* Traditional Deepa oil bowl */}
      <path
        d="M12 90 C16 105 48 105 52 90 C44 93 20 93 12 90 Z"
        fill="#F0AE3B"
        fillOpacity="0.9"
        stroke="#FFF6DC"
        strokeWidth="1"
        strokeOpacity="0.45"
      />
      {/* Lower finial */}
      <path
        d="M28 101 L32 115 L36 101 Z"
        fill="#F0AE3B"
        fillOpacity="0.75"
      />
      {/* Soft Jyothi flames left & right */}
      <path
        d="M15 88 C13 83 16 78 18 82 C19 85 17 88 15 88 Z"
        fill="#FFF6DC"
        fillOpacity="0.95"
      />
      <path
        d="M49 88 C51 83 48 78 46 82 C45 85 47 88 49 88 Z"
        fill="#FFF6DC"
        fillOpacity="0.95"
      />
      {/* Subtle aura */}
      <circle cx="32" cy="86" r="18" fill="#F0AE3B" fillOpacity="0.14" />
    </svg>
  );
}

function MandalaFiligree({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 220 220"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <circle
        cx="110"
        cy="110"
        r="96"
        stroke="#F0AE3B"
        strokeWidth="1.2"
        strokeDasharray="5 5"
      />
      <circle cx="110" cy="110" r="74" stroke="#F0AE3B" strokeWidth="1.2" />
      <circle cx="110" cy="110" r="50" stroke="#F0AE3B" strokeWidth="1" />
      <path
        d="M110 14 C122 52 122 80 110 110 C98 80 98 52 110 14 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M110 206 C122 168 122 140 110 110 C98 140 98 168 110 206 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M14 110 C52 98 80 98 110 110 C80 122 52 122 14 110 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M206 110 C168 98 140 98 110 110 C140 122 168 122 206 110 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M42 42 C72 64 92 84 110 110 C84 92 64 72 42 42 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M178 42 C156 72 136 92 110 110 C128 84 148 64 178 42 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M42 178 C64 148 84 128 110 110 C92 136 72 156 42 178 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
      <path
        d="M178 178 C148 156 128 136 110 110 C136 128 156 148 178 178 Z"
        stroke="#F0AE3B"
        strokeWidth="1"
      />
    </svg>
  );
}

export default function PageHeader({
  titleEn,
  titleKn,
  subtitleEn,
  subtitleKn,
  eyebrowEn,
  eyebrowKn,
  badge,
  backHref,
  backLabelEn = "Back to Home",
  backLabelKn = "ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ",
  actions,
}: PageHeaderProps) {
  const { t } = useLanguage();

  return (
    <header
      data-page-header="temple-sacred"
      className="relative w-full overflow-hidden bg-[#6A0D01] text-white border-b-2 border-[#F0AE3B]/80 shadow-md"
    >
      {/* Corner mandala lotus filigree */}
      <MandalaFiligree className="pointer-events-none select-none absolute -left-20 -bottom-24 w-56 h-56 opacity-[0.09]" />
      <MandalaFiligree className="pointer-events-none select-none absolute -right-20 -top-24 w-56 h-56 opacity-[0.09]" />

      {/* Hanging brass temple lamps (Deepa) */}
      <HangingBrassLamp className="pointer-events-none select-none hidden sm:block absolute left-3 lg:left-10 top-0 w-10 md:w-12 h-24 md:h-28 opacity-75" />
      <HangingBrassLamp className="pointer-events-none select-none hidden sm:block absolute right-3 lg:right-10 top-0 w-10 md:w-12 h-24 md:h-28 opacity-75" />

      <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 sm:py-7 md:py-8">
        {(backHref || actions) && (
          <div className="flex flex-wrap items-center justify-between gap-2.5 mb-3 sm:mb-4">
            {backHref ? (
              <Link
                href={backHref}
                className="btn-temple-pill bg-white/10 hover:bg-[#F0AE3B] text-white hover:text-[#1C1C1C] border border-[#F0AE3B]/75 shadow-xs"
              >
                <ArrowLeft className="w-4 h-4 shrink-0" />
                <span>{t(backLabelEn, backLabelKn)}</span>
              </Link>
            ) : (
              <span />
            )}

            {actions && (
              <div className="flex flex-wrap items-center justify-end gap-2 max-w-full">
                {actions}
              </div>
            )}
          </div>
        )}

        <div className="text-center max-w-3xl mx-auto space-y-1.5">
          {eyebrowEn && eyebrowKn && (
            <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#F0AE3B]/95 leading-snug break-words">
              {t(eyebrowEn, eyebrowKn)}
            </p>
          )}

          <h1 className="font-serif text-2xl sm:text-4xl font-bold text-white leading-tight break-words">
            {t(titleEn, titleKn)}
          </h1>

          {subtitleEn && subtitleKn && (
            <p className="text-xs sm:text-base font-medium text-[#F0AE3B] leading-relaxed break-words">
              {t(subtitleEn, subtitleKn)}
            </p>
          )}

          {badge && (
            <div className="pt-1.5 flex justify-center">{badge}</div>
          )}
        </div>
      </div>
    </header>
  );
}
