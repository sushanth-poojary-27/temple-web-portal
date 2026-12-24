"use client";

import type { CSSProperties } from "react";
import Image from "next/image";
import Link from "next/link";
import { MapPin } from "lucide-react";
import { siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";

interface BlossomConfig {
  id: string;
  left: string;
  duration: string;
  delay: string;
  sway: string;
  opacity: string;
  size: number;
  variant: "marigold" | "jasmine";
  desktopOnly?: boolean;
}

const PUSHPA_BLOSSOMS: BlossomConfig[] = [
  // First 12 visible on both mobile and desktop (continuous negative delays across linear cycles)
  {
    id: "b1",
    left: "5%",
    duration: "11.5s",
    delay: "-1.5s",
    sway: "16px",
    opacity: "0.48",
    size: 18,
    variant: "marigold",
  },
  {
    id: "b2",
    left: "13%",
    duration: "14s",
    delay: "-7.5s",
    sway: "-14px",
    opacity: "0.38",
    size: 15,
    variant: "jasmine",
  },
  {
    id: "b3",
    left: "21%",
    duration: "12.5s",
    delay: "-4s",
    sway: "20px",
    opacity: "0.45",
    size: 17,
    variant: "marigold",
  },
  {
    id: "b4",
    left: "29%",
    duration: "15s",
    delay: "-11s",
    sway: "-16px",
    opacity: "0.37",
    size: 14,
    variant: "jasmine",
  },
  {
    id: "b5",
    left: "37%",
    duration: "11s",
    delay: "-5.5s",
    sway: "15px",
    opacity: "0.52",
    size: 18,
    variant: "marigold",
  },
  {
    id: "b6",
    left: "45%",
    duration: "13.5s",
    delay: "-10s",
    sway: "-18px",
    opacity: "0.40",
    size: 15,
    variant: "jasmine",
  },
  {
    id: "b7",
    left: "54%",
    duration: "12s",
    delay: "-2.2s",
    sway: "14px",
    opacity: "0.49",
    size: 17,
    variant: "marigold",
  },
  {
    id: "b8",
    left: "62%",
    duration: "15.5s",
    delay: "-8.5s",
    sway: "-14px",
    opacity: "0.39",
    size: 14,
    variant: "jasmine",
  },
  {
    id: "b9",
    left: "70%",
    duration: "13s",
    delay: "-6.2s",
    sway: "16px",
    opacity: "0.46",
    size: 18,
    variant: "marigold",
  },
  {
    id: "b10",
    left: "78%",
    duration: "14.5s",
    delay: "-12.5s",
    sway: "-15px",
    opacity: "0.36",
    size: 15,
    variant: "jasmine",
  },
  {
    id: "b11",
    left: "86%",
    duration: "11.8s",
    delay: "-3.1s",
    sway: "14px",
    opacity: "0.51",
    size: 17,
    variant: "marigold",
  },
  {
    id: "b12",
    left: "94%",
    duration: "14.2s",
    delay: "-9.4s",
    sway: "-16px",
    opacity: "0.41",
    size: 15,
    variant: "jasmine",
  },
  // Additional 10 visible on sm+ desktop screens (total 22 on desktop, 12 on mobile)
  {
    id: "b13",
    left: "9%",
    duration: "13.2s",
    delay: "-11.8s",
    sway: "18px",
    opacity: "0.42",
    size: 16,
    variant: "jasmine",
    desktopOnly: true,
  },
  {
    id: "b14",
    left: "17%",
    duration: "12.4s",
    delay: "-0.8s",
    sway: "-15px",
    opacity: "0.54",
    size: 18,
    variant: "marigold",
    desktopOnly: true,
  },
  {
    id: "b15",
    left: "26%",
    duration: "14.8s",
    delay: "-6.8s",
    sway: "16px",
    opacity: "0.39",
    size: 15,
    variant: "jasmine",
    desktopOnly: true,
  },
  {
    id: "b16",
    left: "34%",
    duration: "11.6s",
    delay: "-9.1s",
    sway: "-19px",
    opacity: "0.50",
    size: 17,
    variant: "marigold",
    desktopOnly: true,
  },
  {
    id: "b17",
    left: "42%",
    duration: "15.2s",
    delay: "-3.6s",
    sway: "14px",
    opacity: "0.35",
    size: 14,
    variant: "jasmine",
    desktopOnly: true,
  },
  {
    id: "b18",
    left: "50%",
    duration: "13.8s",
    delay: "-12.2s",
    sway: "-16px",
    opacity: "0.47",
    size: 18,
    variant: "marigold",
    desktopOnly: true,
  },
  {
    id: "b19",
    left: "58%",
    duration: "11.2s",
    delay: "-4.8s",
    sway: "17px",
    opacity: "0.41",
    size: 15,
    variant: "jasmine",
    desktopOnly: true,
  },
  {
    id: "b20",
    left: "66%",
    duration: "14.6s",
    delay: "-13.6s",
    sway: "-14px",
    opacity: "0.53",
    size: 17,
    variant: "marigold",
    desktopOnly: true,
  },
  {
    id: "b21",
    left: "74%",
    duration: "12.8s",
    delay: "-1.9s",
    sway: "15px",
    opacity: "0.38",
    size: 15,
    variant: "jasmine",
    desktopOnly: true,
  },
  {
    id: "b22",
    left: "89%",
    duration: "13.4s",
    delay: "-10.7s",
    sway: "-17px",
    opacity: "0.45",
    size: 18,
    variant: "marigold",
    desktopOnly: true,
  },
];

function MarigoldBlossomSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 5 rounded marigold petals */}
      <circle cx="12" cy="5.5" r="4.2" fill="#F0AE3B" />
      <circle cx="18.2" cy="10" r="4.2" fill="#F59E0B" />
      <circle cx="15.8" cy="17.2" r="4.2" fill="#F0AE3B" />
      <circle cx="8.2" cy="17.2" r="4.2" fill="#F59E0B" />
      <circle cx="5.8" cy="10" r="4.2" fill="#F0AE3B" />
      <circle cx="12" cy="12" r="2.6" fill="#B45309" />
    </svg>
  );
}

function JasmineBlossomSvg({ size }: { size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none">
      {/* 5 rounded white jasmine petals */}
      <circle cx="12" cy="6.2" r="3.6" fill="#FFFDF8" />
      <circle cx="17.5" cy="10.2" r="3.6" fill="#FFFDF8" />
      <circle cx="15.4" cy="16.6" r="3.6" fill="#FFFDF8" />
      <circle cx="8.6" cy="16.6" r="3.6" fill="#FFFDF8" />
      <circle cx="6.5" cy="10.2" r="3.6" fill="#FFFDF8" />
      <circle cx="12" cy="12" r="2.2" fill="#F0AE3B" />
    </svg>
  );
}

function HangingCornerBell({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 48 92"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <line
        x1="24"
        y1="0"
        x2="24"
        y2="28"
        stroke="#F0AE3B"
        strokeWidth="1.8"
        strokeDasharray="3 2.5"
      />
      <circle cx="24" cy="31" r="3" fill="#F0AE3B" />
      <path
        d="M14 48 C14 37 19 33 24 33 C29 33 34 37 34 48 L39 60 C39 62 37 64 35 64 L13 64 C11 64 9 62 9 60 Z"
        fill="#F0AE3B"
        stroke="#FFFDF8"
        strokeWidth="0.9"
        strokeOpacity="0.6"
      />
      <circle cx="24" cy="68" r="3.5" fill="#F0AE3B" />
    </svg>
  );
}

export default function Hero() {
  const { language, t } = useLanguage();

  return (
    <section
      id="home"
      className="relative w-full overflow-hidden bg-[#6A0D01] text-[#FFFDF8]"
    >
      {/* Hero Banner Image Container */}
      <div className="relative w-full overflow-hidden min-h-[460px] sm:min-h-[520px] md:min-h-[580px] [@media(max-height:500px)]:min-h-[260px] flex flex-col justify-end">
        {/* Slow breathing Devi sanctuary backdrop */}
        <div className="absolute inset-0 animate-temple-hero-breath">
          <Image
            src={siteData.assets.heroBanner}
            alt={t(
              `${siteData.trustName} Hero Banner`,
              `${siteData.trustNameKn} ಮುಖ್ಯ ಚಿತ್ರ`
            )}
            fill
            priority
            fetchPriority="high"
            quality={90}
            sizes="(max-width: 767px) 1920px, 100vw"
            className="w-full h-full object-cover object-[78%_center] md:object-center [@media(max-height:500px)]:object-top"
          />
        </div>

        {/* Directional Warm Kumkuma Dark-Maroon Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-[#240601]/95 via-[#240601]/70 via-45% to-transparent md:bg-gradient-to-r md:from-[#2B0902]/90 md:via-[#2B0902]/65 md:to-transparent" />

        {/* Subtle Live Temple Ambient Overlay (CSS transforms + opacity + inline SVG) */}
        <div
          aria-hidden="true"
          className="pointer-events-none select-none absolute inset-0 overflow-hidden z-[2]"
        >
          {/* Warm Deepa Ember Glows near lamp zones */}
          <div
            className="animate-temple-ember absolute -left-8 bottom-16 w-48 h-48 sm:w-72 sm:h-72 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, rgba(240,174,59,0.55) 0%, rgba(240,174,59,0) 70%)",
            }}
          />
          <div
            className="animate-temple-ember absolute right-8 top-14 w-44 h-44 sm:w-64 sm:h-64 rounded-full opacity-20"
            style={{
              background:
                "radial-gradient(circle, rgba(240,174,59,0.5) 0%, rgba(240,174,59,0) 70%)",
              animationDelay: "-2.6s",
            }}
          />

          {/* Top-Corner Gentle Bell Sway */}
          <HangingCornerBell className="animate-temple-bell absolute top-0 left-3 sm:left-6 w-8 sm:w-10 h-16 sm:h-20 opacity-25" />
          <HangingCornerBell className="animate-temple-bell absolute top-0 right-3 sm:right-6 w-8 sm:w-10 h-16 sm:h-20 opacity-25 [animation-delay:-3s]" />

          {/* Pushpa Vrishti (Marigold & Jasmine Blossoms fading softly above title/buttons) */}
          <div
            className="absolute inset-0 motion-reduce:hidden"
            style={{
              maskImage:
                "linear-gradient(to bottom, black 0%, black 38%, transparent 52%)",
              WebkitMaskImage:
                "linear-gradient(to bottom, black 0%, black 38%, transparent 52%)",
            }}
          >
            {PUSHPA_BLOSSOMS.map((blossom) => {
              const blossomStyle = {
                left: blossom.left,
                top: "0",
                animationDuration: blossom.duration,
                animationDelay: blossom.delay,
                "--petal-sway": blossom.sway,
                "--petal-opacity": blossom.opacity,
              } as CSSProperties;

              return (
                <div
                  key={blossom.id}
                  style={blossomStyle}
                  className={`animate-temple-petal absolute ${
                    blossom.desktopOnly ? "hidden sm:block" : ""
                  }`}
                >
                  {blossom.variant === "marigold" ? (
                    <MarigoldBlossomSvg size={blossom.size} />
                  ) : (
                    <JasmineBlossomSvg size={blossom.size} />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Overlay Hero Content */}
        <div className="relative z-10 max-w-7xl mx-auto w-full px-4 sm:px-6 pt-52 sm:pt-60 pb-8 md:py-24 [@media(max-height:500px)]:pt-14 [@media(max-height:500px)]:pb-5 flex flex-col justify-end md:justify-center items-start text-left">
          <div className="w-full max-w-[68%] sm:max-w-[65%] md:max-w-2xl lg:max-w-3xl min-w-0 space-y-3 sm:space-y-4">
            <p className="text-[11px] sm:text-xs font-medium tracking-wider uppercase text-[#F0AE3B] mb-2 drop-shadow-[0_2px_6px_rgba(28,28,28,0.85)] md:drop-shadow-none break-words">
              {t(
                "Official Temple Portal • Ullur",
                "ಅಧಿಕೃತ ಶ್ರೀ ಕ್ಷೇತ್ರ ಜಾಲತಾಣ • ಉಳ್ಳೂರು"
              )}
            </p>

            <h1
              className={`${
                language === "kn"
                  ? "text-lg sm:text-2xl md:text-3xl lg:text-[2.35rem] lg:leading-[1.3] leading-relaxed"
                  : "text-xl sm:text-3xl md:text-4xl lg:text-[2.75rem] lg:leading-[1.18] leading-snug"
              } font-serif font-bold tracking-tight text-white drop-shadow-[0_2px_6px_rgba(28,28,28,0.85)] md:drop-shadow-md break-words`}
            >
              {t(siteData.trustName, siteData.trustNameKn)}
            </h1>

            <p className="flex items-start gap-2 text-xs sm:text-sm md:text-base text-[#FFFDF8]/95 font-medium leading-relaxed drop-shadow-[0_2px_6px_rgba(28,28,28,0.85)] md:drop-shadow-none min-w-0">
              <MapPin className="w-4 h-4 sm:w-5 sm:h-5 text-[#F0AE3B] shrink-0 mt-0.5" />
              <span className="min-w-0 break-words">
                {t(siteData.fullAddress, siteData.fullAddressKn)}
              </span>
            </p>
          </div>

          {/* CTA Buttons with Clear Primary vs. Secondary Hierarchy */}
          <div className="pt-4 sm:pt-5 [@media(max-height:500px)]:pt-3 w-full sm:w-auto flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-2.5 sm:gap-3">
            {siteData.heroCtas.map((cta) => {
              const ctaClasses =
                cta.variant === "primary"
                  ? "btn-temple-primary w-full sm:w-auto text-sm sm:text-base text-center leading-snug [@media(max-height:500px)]:min-h-[38px] [@media(max-height:500px)]:py-1.5"
                  : "inline-flex items-center justify-center w-full sm:w-auto min-h-[46px] [@media(max-height:500px)]:min-h-[38px] [@media(max-height:500px)]:py-1.5 rounded-full px-5 sm:px-6 py-2.5 text-sm sm:text-base font-semibold border-[1.5px] border-[#F0AE3B]/85 bg-[#6A0D01]/65 backdrop-blur-sm text-[#FFFDF8] hover:bg-[#6A0D01]/90 hover:border-[#F0AE3B] shadow-sm active:scale-[0.98] transition-all leading-snug text-center";

              return (
                <Link key={cta.id} href={cta.href} className={ctaClasses}>
                  {t(cta.label, cta.labelKn)}
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
