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

function HangingTempleDeepa({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 64 128"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      {/* Suspension link from top gold border */}
      <line
        x1="32"
        y1="0"
        x2="32"
        y2="40"
        stroke="#F0AE3B"
        strokeWidth="2"
        strokeDasharray="4 3"
        strokeOpacity="0.85"
      />
      <circle cx="32" cy="44" r="3.5" fill="#F0AE3B" />
      {/* Ornate lamp canopy */}
      <path
        d="M21 55 C25 47 39 47 43 55 Z"
        fill="#F0AE3B"
        fillOpacity="0.92"
      />
      {/* Central fluted stem */}
      <line
        x1="32"
        y1="55"
        x2="32"
        y2="78"
        stroke="#F0AE3B"
        strokeWidth="2.8"
      />
      <circle cx="32" cy="66" r="2.6" fill="#F0AE3B" />
      {/* Traditional South Indian brass Deepa oil bowl */}
      <path
        d="M10 85 C14 102 50 102 54 85 C44 89 20 89 10 85 Z"
        fill="#F0AE3B"
        stroke="#FFFDF8"
        strokeWidth="1"
        strokeOpacity="0.55"
      />
      {/* Lower kalasha finial */}
      <path d="M27.5 97 L32 114 L36.5 97 Z" fill="#F0AE3B" />
      <circle cx="32" cy="117" r="2" fill="#F0AE3B" />
      {/* Glowing Deepa flame tips (outer #FDE047 + bright #FFFDF8 core) */}
      <path
        d="M13 83 C10.5 77 14 71 16.5 76 C18 79.5 15.5 83 13 83 Z"
        fill="#FDE047"
      />
      <path
        d="M13.5 82 C12.4 79 13.8 75.5 15 78 C15.6 79.8 14.6 82 13.5 82 Z"
        fill="#FFFDF8"
      />
      <path
        d="M51 83 C53.5 77 50 71 47.5 76 C46 79.5 48.5 83 51 83 Z"
        fill="#FDE047"
      />
      <path
        d="M50.5 82 C51.6 79 50.2 75.5 49 78 C48.4 79.8 49.4 82 50.5 82 Z"
        fill="#FFFDF8"
      />
      {/* Soft warm Jyothi aura */}
      <circle cx="32" cy="82" r="20" fill="#FDE047" fillOpacity="0.14" />
    </svg>
  );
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
      className="relative overflow-hidden scroll-mt-24 w-full bg-gradient-to-r from-[#6A0D01]/90 via-[#7A1608]/85 to-[#6A0D01]/90 text-white text-center border-y border-[#F0AE3B]/50 shadow-sm"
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

      <div className="relative max-w-5xl mx-auto py-6 sm:py-8 [@media(max-height:500px)]:py-3">
        {/* Symmetrical South Indian hanging brass temple lamps (Deepa) */}
        <HangingTempleDeepa className="pointer-events-none select-none absolute top-0 left-3 md:left-6 lg:left-10 w-6 h-11 md:w-12 md:h-20 opacity-65 md:opacity-85" />
        <HangingTempleDeepa className="pointer-events-none select-none absolute top-0 right-3 md:right-6 lg:right-10 w-6 h-11 md:w-12 md:h-20 opacity-65 md:opacity-85" />

        <div className="relative z-10 max-w-3xl mx-auto px-11 md:px-20 space-y-1.5">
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
    </div>
  );
}
