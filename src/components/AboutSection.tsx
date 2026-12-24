"use client";

import { useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  ChevronDown,
  ChevronUp,
  Clock,
  MessageCircle,
  Phone,
  ShieldCheck,
  Users,
} from "lucide-react";
import {
  COMMITTEE_TERM_META,
  type ResolvedCommitteeMember,
} from "@/data/committee";
import { siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import CommitteeMemberCard from "@/components/CommitteeMemberCard";
import Reveal from "@/components/Reveal";
import SectionDividerBanner from "@/components/SectionDividerBanner";

interface AboutSectionProps {
  leaders: ResolvedCommitteeMember[];
}

export default function AboutSection({ leaders }: AboutSectionProps) {
  const { t } = useLanguage();
  const [isExpanded, setIsExpanded] = useState(false);

  return (
    <section
      aria-label={t(
        "About the Temple, Trust & Managing Committee",
        "ಶ್ರೀ ಕ್ಷೇತ್ರ, ಟ್ರಸ್ಟ್ ಮತ್ತು ವ್ಯವಸ್ಥಾಪನಾ ಸಮಿತಿ"
      )}
      className="bg-[#F5EED1] text-[#1C1C1C]"
    >
      {/* Full-Width Maroon Section Divider 1: About Temple & Trust */}
      <SectionDividerBanner
        id="about"
        eyebrowEn="ABOUT THE TEMPLE & TRUST"
        eyebrowKn="ಶ್ರೀ ಕ್ಷೇತ್ರ ಮತ್ತು ಟ್ರಸ್ಟ್ ಪರಿಚಯ"
        titleEn="About Temple & Trust"
        titleKn="ಕ್ಷೇತ್ರ ಪರಿಚಯ ಮತ್ತು ಟ್ರಸ್ಟ್"
        subtitleEn={siteData.trustProfile.legalName}
        subtitleKn={siteData.trustProfile.legalNameKn}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-14">
        {/* Part 1: Compact Temple & Trust Summary Card + Expandable Details */}
        <div className="temple-card p-4 sm:p-6 md:p-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 sm:gap-7 items-center">
            {/* Left / Top: 4:3 Landscape Photo + Subtle Caption */}
            <Reveal variant="left-to-right" delay={0} className="lg:col-span-5 min-w-0 space-y-2">
              <div className="group relative aspect-[4/3] w-full overflow-hidden rounded-xl border-2 border-[#E5D3A3] bg-[#EFE6D4] shadow-sm [@media(max-height:500px)]:max-h-[55vh]">
                <Image
                  src="/assets/website-assets/first-temple-2008.png"
                  alt={t(
                    "Original Shri Durgaparameshwari Sannidhana (2007), Ullur",
                    "ಮೂಲ ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಸನ್ನಿಧಾನ (2007), ಉಳ್ಳೂರು"
                  )}
                  fill
                  sizes="(max-width: 1024px) 100vw, 480px"
                  className="w-full h-full object-cover object-center [@media(max-height:500px)]:object-top transition-transform duration-700 ease-out group-hover:scale-110 group-hover:translate-x-1"
                />
              </div>
              <p className="text-[11px] sm:text-xs font-semibold text-[#6A0D01]/90 text-center tracking-wide">
                {t(
                  "Original Sannidhana (2007) • Regd. Trust 2008",
                  "ಮೂಲ ಸನ್ನಿಧಾನ (2007) • ನೋಂದಾಯಿತ ಟ್ರಸ್ಟ್ 2008"
                )}
              </p>
            </Reveal>

            {/* Right / Bottom: Concise Scannable Summary + 2-Box Strip + Toggle Button */}
            <div className="lg:col-span-7 min-w-0 space-y-3.5 sm:space-y-4">
              <Reveal variant="left-to-right" delay={0.08}>
                <div className="rounded-xl bg-[#FAF7F2] p-3.5 sm:p-4 border border-[#E5D3A3]/80 space-y-1.5">
                  <h3 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-[#6A0D01] leading-snug break-words">
                    {t(
                      siteData.trustProfile.legalName,
                      siteData.trustProfile.legalNameKn
                    )}
                  </h3>

                  <p className="text-xs sm:text-sm md:text-base text-[#4A2511]/90 font-medium leading-relaxed break-words">
                    {t(
                      "Conductors of Shri Durgaparameshwari Education Trust (Vidyanidhi) • Shri Devi Kripa, Ullur Village, Udupi - 574119.",
                      "ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಎಜುಕೇಶನ್ ಟ್ರಸ್ಟ್ (ವಿದ್ಯಾನಿಧಿ) ಸಂಚಾಲಕರು • ಶ್ರೀ ದೇವಿ ಕೃಪಾ, ಉಳ್ಳೂರು ಗ್ರಾಮ, ಉಡುಪಿ - 574119."
                    )}
                  </p>
                </div>
              </Reveal>

              {/* Compact 2-Box Essential Strip */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 sm:gap-3.5 pt-0.5">
                <Reveal variant="left-to-right" delay={0.16} className="h-full">
                  <div
                    id="timings"
                    className="scroll-mt-28 h-full min-w-0 rounded-xl bg-[#FAF7F2] p-3 sm:p-3.5 border border-[#E5D3A3] space-y-1 flex flex-col justify-center"
                  >
                    <p className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wide text-[#9A7214]">
                      <Clock className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">
                        {t("Daily Darshan", "ದೈನಂದಿನ ದರ್ಶನ")}
                      </span>
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#1C1C1C] leading-snug">
                      {t(
                        siteData.darshanTimings.morning,
                        siteData.darshanTimings.morningKn
                      )}
                    </p>
                    <p className="text-xs sm:text-sm font-bold text-[#1C1C1C] leading-snug">
                      {t(
                        siteData.darshanTimings.evening,
                        siteData.darshanTimings.eveningKn
                      )}
                    </p>
                  </div>
                </Reveal>

                <Reveal variant="left-to-right" delay={0.24} className="h-full">
                  <div className="h-full min-w-0 rounded-xl bg-[#FAF7F2] p-3 sm:p-3.5 border border-[#E5D3A3] space-y-1.5 flex flex-col justify-center">
                    <p className="flex items-center gap-1.5 text-[11px] sm:text-xs font-bold uppercase tracking-wide text-[#9A7214]">
                      <Users className="w-3.5 h-3.5 shrink-0" />
                      <span className="line-clamp-1">
                        {t(
                          siteData.trustProfile.founderLabel,
                          siteData.trustProfile.founderLabelKn
                        )}
                      </span>
                    </p>
                    <p className="text-sm sm:text-base font-extrabold text-[#6A0D01] leading-snug break-words">
                      {t(
                        siteData.trustProfile.founderName,
                        siteData.trustProfile.founderNameKn
                      )}
                    </p>
                    <p className="inline-flex items-center gap-1.5 text-xs font-bold text-[#4A2511] tabular-nums">
                      <Phone className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                      <span>9964147270</span>
                    </p>
                    <div className="flex flex-wrap items-center gap-2 pt-0.5">
                      <a
                        href="tel:+919964147270"
                        aria-label={t(
                          "Call Sri Dinesh Shanthi at 9964147270",
                          "ಶ್ರೀ ದಿನೇಶ್ ಶಾಂತಿ ಅವರಿಗೆ ಕರೆ ಮಾಡಿ 9964147270"
                        )}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold bg-[#6A0D01] hover:bg-[#520a01] text-[#FFFDF8] border border-[#F0AE3B]/80 shadow-xs transition-colors"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#F0AE3B] shrink-0" />
                        <span>{t("Call", "ಕರೆ")}</span>
                      </a>
                      <a
                        href="https://wa.me/919964147270"
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(
                          "Message Sri Dinesh Shanthi on WhatsApp",
                          "ಶ್ರೀ ದಿನೇಶ್ ಶಾಂತಿ ಅವರಿಗೆ ವಾಟ್ಸಾಪ್ ಸಂದೇಶ ಕಳುಹಿಸಿ"
                        )}
                        className="inline-flex items-center justify-center gap-1.5 min-h-[36px] px-3 rounded-full text-xs font-semibold bg-[#15803D] hover:bg-[#166534] text-white border border-[#15803D] shadow-xs transition-colors"
                      >
                        <MessageCircle className="w-3.5 h-3.5 shrink-0" />
                        <span>{t("WhatsApp", "ವಾಟ್ಸಾಪ್")}</span>
                      </a>
                    </div>
                  </div>
                </Reveal>
              </div>

              {/* Secondary Ivory/Maroon Toggle Button */}
              <div className="pt-1">
                <button
                  type="button"
                  onClick={() => setIsExpanded((prev) => !prev)}
                  aria-expanded={isExpanded}
                  aria-controls="about-heritage-details"
                  className="btn-temple-secondary w-full sm:w-auto text-xs sm:text-sm"
                >
                  <span>
                    {isExpanded
                      ? t("Show Less ↑", "ಕಡಿಮೆ ತೋರಿಸಿ ↑")
                      : t(
                          "Read Full Trust & Heritage Details ↓",
                          "ಟ್ರಸ್ಟ್ ಮತ್ತು ಪರಂಪರೆಯ ಸಂಪೂರ್ಣ ವಿವರ ಓದಿ ↓"
                        )}
                  </span>
                  {isExpanded ? (
                    <ChevronUp className="w-4 h-4 shrink-0" />
                  ) : (
                    <ChevronDown className="w-4 h-4 shrink-0" />
                  )}
                </button>
              </div>
            </div>
          </div>

          {/* Expandable Full Details Panel (Collapsed by Default) */}
          <div
            id="about-heritage-details"
            aria-hidden={!isExpanded}
            className={`grid transition-[grid-template-rows,opacity,margin] duration-300 ease-out ${
              isExpanded
                ? "grid-rows-[1fr] opacity-100 mt-6"
                : "grid-rows-[0fr] opacity-0 mt-0 pointer-events-none"
            }`}
          >
            <div className="overflow-hidden">
              <div className="border-t border-[#C59B27]/45 pt-5 space-y-4">
                {/* Official Registration + Guiding Quote */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="flex items-start gap-3 rounded-2xl bg-[#FAF7F2] p-4 border border-[#C59B27]/45">
                    <ShieldCheck className="w-5 h-5 text-[#9A7214] shrink-0 mt-0.5" />
                    <div className="min-w-0 space-y-1">
                      <p className="text-xs font-bold uppercase tracking-wide text-[#7A1C1C]">
                        {t("Official Registration", "ಅಧಿಕೃತ ಟ್ರಸ್ಟ್ ನೋಂದಣಿ")}
                      </p>
                      <p className="text-xs sm:text-sm font-semibold text-[#2B1810] leading-relaxed break-words">
                        {t(
                          siteData.trustProfile.registrationDetails,
                          siteData.trustProfile.registrationDetailsKn
                        )}
                      </p>
                    </div>
                  </div>

                  <div className="rounded-2xl border-l-4 border-[#7A1C1C] bg-[#FAF7F2] px-4 py-3.5 border-y border-r border-y-[#C59B27]/40 border-r-[#C59B27]/40 space-y-1">
                    <blockquote className="text-sm sm:text-base font-bold italic text-[#7A1C1C] break-words">
                      &ldquo;
                      {t(
                        siteData.trustProfile.motto,
                        siteData.trustProfile.mottoKn
                      )}
                      &rdquo;
                    </blockquote>
                    <p className="text-xs sm:text-sm text-[#4A2511]/90 leading-relaxed break-words">
                      {t(
                        siteData.trustProfile.mottoSubline,
                        siteData.trustProfile.mottoSublineKn
                      )}
                    </p>
                  </div>
                </div>

                {/* Sacred Heritage & Trust Mission */}
                <div className="rounded-2xl bg-[#FAF7F2] p-4 sm:p-5 border border-[#C59B27]/45 space-y-3.5">
                  <div className="space-y-1.5">
                    <h3 className="text-xs sm:text-sm font-bold uppercase tracking-wider text-[#7A1C1C]">
                      {t(
                        "Sacred Heritage & Trust Mission",
                        "ಶ್ರೀ ಕ್ಷೇತ್ರದ ಪರಂಪರೆ ಮತ್ತು ಟ್ರಸ್ಟ್ ಧ್ಯೇಯೋದ್ದೇಶಗಳು"
                      )}
                    </h3>
                    <p className="text-xs sm:text-sm md:text-base text-[#2B1810] leading-relaxed break-words">
                      {t(
                        siteData.trustProfile.heritageSummary,
                        siteData.trustProfile.heritageSummaryKn
                      )}
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    {siteData.trustProfile.coreObjectives.map((obj) => (
                      <div
                        key={obj.id}
                        className="min-w-0 rounded-xl bg-[#FDF8EE] p-3.5 border border-[#C59B27]/45 space-y-1"
                      >
                        <p className="text-xs sm:text-sm font-bold text-[#7A1C1C] break-words">
                          {t(obj.title, obj.titleKn)}
                        </p>
                        <p className="text-xs sm:text-sm text-[#4A2511]/90 leading-relaxed break-words">
                          {t(obj.description, obj.descriptionKn)}
                        </p>
                      </div>
                    ))}
                  </div>

                  <p className="text-xs sm:text-sm font-semibold text-[#7A1C1C] bg-[#F7F0E2] rounded-xl px-3.5 py-2.5 border border-[#C59B27]/50 break-words">
                    {t(
                      siteData.trustProfile.inclusionNote,
                      siteData.trustProfile.inclusionNoteKn
                    )}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>

      {/* Full-Width Maroon Section Divider 2: Managing Committee */}
      <SectionDividerBanner
        id="committee"
        eyebrowEn="TRUST MANAGEMENT & CLERGY"
        eyebrowKn="ಆಡಳಿತ ಮಂಡಳಿ ಮತ್ತು ಅರ್ಚಕ ವೃಂದ"
        titleEn="Managing Committee & Temple Priests"
        titleKn="ವ್ಯವಸ್ಥಾಪನಾ ಸಮಿತಿ ಮತ್ತು ಪ್ರಧಾನ ಅರ್ಚಕರು"
        subtitleEn={COMMITTEE_TERM_META.termShort}
        subtitleKn={COMMITTEE_TERM_META.termShortKn}
      />

      {/* Part 2: Compact 4-Card Homepage Committee Preview */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-12 md:py-14 [@media(orientation:landscape)_and_(max-height:500px)]:py-6 space-y-7 [@media(orientation:landscape)_and_(max-height:500px)]:space-y-4">
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 [@media(orientation:landscape)_and_(max-height:500px)]:grid-cols-4 gap-4 sm:gap-5 [@media(orientation:landscape)_and_(max-height:500px)]:gap-2.5 items-stretch">
          {leaders.map((member, index) => (
            <Reveal key={member.id} variant="up" delay={index * 0.08} className="h-full flex flex-col">
              <CommitteeMemberCard member={member} />
            </Reveal>
          ))}
        </div>

        <Reveal variant="up" delay={0.16} className="text-center pt-1">
          <Link
            href="/committee"
            className="btn-temple-secondary text-sm sm:text-base"
          >
            <span>
              {t(
                "View Full Committee (23 Members)",
                "ಸಂಪೂರ್ಣ ಸಮಿತಿ ವೀಕ್ಷಿಸಿ (23 ಸದಸ್ಯರು)"
              )}
            </span>
            <ArrowRight className="w-4 h-4 shrink-0" />
          </Link>
        </Reveal>
      </div>
    </section>
  );
}
