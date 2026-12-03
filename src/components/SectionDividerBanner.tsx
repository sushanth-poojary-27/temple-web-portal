"use client";

import { useLanguage } from "@/context/LanguageContext";

interface SectionDividerBannerProps {
  id?: string;
  secondaryAnchorId?: string;
  eyebrowEn: string;
  eyebrowKn: string;
  titleEn: string;
  titleKn: string;
  subtitleEn?: string;
  subtitleKn?: string;
}

function SacredTempleFiligree({ className = "" }: { className?: string }) {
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

export default function SectionDividerBanner({
  id,
  secondaryAnchorId,
  eyebrowEn,
  eyebrowKn,
  titleEn,
  titleKn,
  subtitleEn,
  subtitleKn,
}: SectionDividerBannerProps) {
  const { t } = useLanguage();

  return (
    <div
      id={id}
      data-section-divider="temple-maroon"
      className="relative overflow-hidden scroll-mt-24 w-full bg-gradient-to-r from-[#6A0D01]/90 via-[#7A1608]/85 to-[#6A0D01]/90 text-white py-6 sm:py-8 px-4 text-center border-y border-[#F0AE3B]/50 shadow-sm"
    >
      {secondaryAnchorId && (
        <span
          id={secondaryAnchorId}
          className="scroll-mt-24 block h-0"
          aria-hidden="true"
        />
      )}

      {/* Low-opacity inline SVG temple floral filigree edges */}
      <SacredTempleFiligree className="pointer-events-none select-none opacity-15 absolute -left-14 top-1/2 -translate-y-1/2 w-36 h-36 sm:w-44 sm:h-44" />
      <SacredTempleFiligree className="pointer-events-none select-none opacity-15 absolute -right-14 top-1/2 -translate-y-1/2 w-36 h-36 sm:w-44 sm:h-44" />

      <div className="relative z-10 max-w-3xl mx-auto space-y-1.5">
        <p className="text-[11px] sm:text-xs font-bold uppercase tracking-widest text-[#F0AE3B] leading-snug break-words">
          {t(eyebrowEn, eyebrowKn)}
        </p>
        <h2 className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold text-white leading-snug break-words">
          {t(titleEn, titleKn)}
        </h2>
        {subtitleEn && subtitleKn && (
          <p className="text-xs sm:text-sm md:text-base text-[#FFFDF8]/90 max-w-2xl mx-auto leading-relaxed break-words">
            {t(subtitleEn, subtitleKn)}
          </p>
        )}
      </div>
    </div>
  );
}
