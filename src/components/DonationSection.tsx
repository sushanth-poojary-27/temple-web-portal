"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  ShieldCheck,
} from "lucide-react";
import { sevaList, siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import Reveal from "@/components/Reveal";
import SectionDividerBanner from "@/components/SectionDividerBanner";

export default function DonationSection() {
  const { t } = useLanguage();

  const minSevaPrice = Math.min(...sevaList.map((s) => s.price));

  return (
    <section
      aria-label={t(
        "Seva Booking & Temple Donations",
        "ಆನ್‌ಲೈನ್ ಸೇವಾ ನೋಂದಣಿ ಮತ್ತು ದೇಣಿಗೆ ಸಮರ್ಪಣೆ"
      )}
      className="bg-[#F5EED1] border-y border-[#E5D3A3] text-[#1C1C1C]"
    >
      <SectionDividerBanner
        id="donate"
        eyebrowEn="SACRED OFFERINGS & SUPPORT"
        eyebrowKn="ಸೇವಾ ಕೈಂಕರ್ಯ ಮತ್ತು ದೇಣಿಗೆ"
        titleEn="Seva Booking & Temple Donations"
        titleKn="ಆನ್‌ಲೈನ್ ಸೇವಾ ನೋಂದಣಿ ಮತ್ತು ದೇಣಿಗೆ ಸಮರ್ಪಣೆ"
        subtitleEn={`Offer sacred Sevas to Goddess Durgaparameshwari or support student education and Annadana at ${siteData.shortName}.`}
        subtitleKn={`${siteData.shortNameKn} ಕ್ಷೇತ್ರದಲ್ಲಿ ಶ್ರೀ ದೇವಿಗೆ ಪೂಜಾ ಸೇವೆ ಸಲ್ಲಿಸಿ ಅಥವಾ ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಅನ್ನದಾನ ಸೇವೆಗೆ ಕೈಜೋಡಿಸಿ.`}
      />

      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 space-y-8 sm:space-y-10">
        {/* 2-Column High-Impact Sacred Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Card 1: Book a Seva -> /donate/seva */}
          <Reveal variant="left-to-right" delay={0} className="h-full">
            <article
              id="seva-form"
              className="scroll-mt-24 h-full temple-card-interactive overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Maroon & Gold Ritual Header Strip */}
                <div className="bg-[#6A0D01] border-b-2 border-[#F0AE3B] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F0AE3B]">
                    <Flame className="w-4 h-4 shrink-0" />
                    <span>
                      {t(
                        `TEMPLE RITUALS • ${sevaList.length} SEVAS`,
                        `ಪೂಜಾ ಸೇವೆಗಳು • ${sevaList.length} ಸೇವೆಗಳು`
                      )}
                    </span>
                  </span>
                  <span className="rounded-full bg-[#FFFDF8]/15 border border-[#F0AE3B]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDF8] whitespace-nowrap">
                    {t(
                      `From ₹${minSevaPrice}`,
                      `₹${minSevaPrice} ರಿಂದ ಪ್ರಾರಂಭ`
                    )}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-5 sm:p-7 space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#6A0D01] leading-snug">
                      {t("Book a Seva", "ಪೂಜಾ ಸೇವೆ ಕಾಯ್ದಿರಿಸಿ")}
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A2511]/90 leading-relaxed">
                      {t(
                        "Perform Sankalpa poojas in your family's name on your chosen auspicious date at Ullur Sannidhana.",
                        "ನಿಮ್ಮ ಆಯ್ಕೆಯ ಶುಭ ದಿನಾಂಕದಂದು ನಿಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ಉಳ್ಳೂರು ಸನ್ನಿಧಾನದಲ್ಲಿ ಸಂಕಲ್ಪ ಪೂಜೆ ನೆರವೇರಿಸಿ."
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Primary Turmeric-Gold Shimmer CTA */}
              <div className="px-5 sm:px-7 pb-6 pt-2 [@media(max-height:500px)]:pb-4">
                <Link
                  href="/donate/seva"
                  className="group btn-temple-primary btn-gold-shimmer w-full text-sm sm:text-base [@media(max-height:500px)]:min-h-[38px] [@media(max-height:500px)]:py-1.5"
                >
                  <span>
                    {t("Book a Seva Online", "ಆನ್‌ಲೈನ್ ಮೂಲಕ ಸೇವೆ ಕಾಯ್ದಿರಿಸಿ")}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          </Reveal>

          {/* Card 2: Education & General Trust Fund -> /donate/education-trust */}
          <Reveal variant="left-to-right" delay={0.12} className="h-full">
            <article
              id="donate-form"
              className="scroll-mt-24 h-full temple-card-interactive overflow-hidden flex flex-col justify-between"
            >
              <div>
                {/* Maroon & Gold Welfare Header Strip */}
                <div className="bg-[#6A0D01] border-b-2 border-[#F0AE3B] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
                  <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F0AE3B]">
                    <BookOpen className="w-4 h-4 shrink-0" />
                    <span>
                      {t(
                        "VIDYANIDHI & ANNADANA",
                        "ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಅನ್ನದಾನ"
                      )}
                    </span>
                  </span>
                  <span className="rounded-full bg-[#FFFDF8]/15 border border-[#F0AE3B]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDF8] whitespace-nowrap">
                    {t("Custom Amount", "ಇಚ್ಛೆಯ ಮೊತ್ತ")}
                  </span>
                </div>

                {/* Card Body */}
                <div className="p-5 sm:p-7 space-y-4">
                  <div className="space-y-1.5">
                    <h3 className="text-xl sm:text-2xl font-extrabold text-[#6A0D01] leading-snug">
                      {t(
                        "Education & General Trust Fund",
                        "ಶೈಕ್ಷಣಿಕ ಮತ್ತು ಸಾಮಾನ್ಯ ಟ್ರಸ್ಟ್ ನಿಧಿ"
                      )}
                    </h3>
                    <p className="text-sm sm:text-base text-[#4A2511]/90 leading-relaxed">
                      {t(
                        "Empower deserving rural students through Vidyanidhi scholarships, community Annadana, and temple upkeep.",
                        "ಅರ್ಹ ವಿದ್ಯಾರ್ಥಿಗಳಿಗೆ ವಿದ್ಯಾನಿಧಿ ನೆರವು, ಸಾರ್ವಜನಿಕ ಅನ್ನದಾನ ಹಾಗೂ ಶ್ರೀ ಕ್ಷೇತ್ರದ ಅಭಿವೃದ್ಧಿ ಕಾರ್ಯಗಳಿಗೆ ಕೈಜೋಡಿಸಿ."
                      )}
                    </p>
                  </div>

                  {/* Clear Impact Pills */}
                  <div className="flex flex-wrap gap-2">
                    {[
                      {
                        en: "Student Scholarships",
                        kn: "ವಿದ್ಯಾರ್ಥಿ ವೇತನ",
                      },
                      {
                        en: "Annual Annadana",
                        kn: "ವಾರ್ಷಿಕ ಅನ್ನದಾನ",
                      },
                      {
                        en: "Temple Development",
                        kn: "ಕ್ಷೇತ್ರದ ಅಭಿವೃದ್ಧಿ",
                      },
                    ].map((pill) => (
                      <span
                        key={pill.en}
                        className="inline-flex items-center gap-1.5 rounded-full bg-[#FFF6DC] border border-[#E5D3A3] px-3 py-1 text-xs font-bold text-[#6A0D01]"
                      >
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                        <span>{t(pill.en, pill.kn)}</span>
                      </span>
                    ))}
                  </div>
                </div>
              </div>

              {/* Primary Turmeric-Gold Shimmer CTA */}
              <div className="px-5 sm:px-7 pb-6 pt-2 [@media(max-height:500px)]:pb-4">
                <Link
                  href="/donate/education-trust"
                  className="group btn-temple-primary btn-gold-shimmer w-full text-sm sm:text-base [@media(max-height:500px)]:min-h-[38px] [@media(max-height:500px)]:py-1.5"
                >
                  <span>
                    {t(
                      "Contribute to Trust Fund",
                      "ಟ್ರಸ್ಟ್ ನಿಧಿಗೆ ದೇಣಿಗೆ ನೀಡಿ"
                    )}
                  </span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </Link>
              </div>
            </article>
          </Reveal>
        </div>

        {/* Dignified Trust Transparency Notice Pill */}
        <Reveal variant="up" delay={0.12}>
          <div className="temple-card px-4 sm:px-6 py-3.5 flex items-center justify-center gap-2.5 text-center">
            <ShieldCheck className="w-4 h-4 text-[#9A7214] shrink-0 hidden sm:inline-block" />
            <p className="text-xs sm:text-sm font-semibold text-[#1C1C1C] leading-relaxed">
              {t(
                "Registered Public Charitable Trust • Instant Digital Receipt",
                "ನೋಂದಾಯಿತ ಸಾರ್ವಜನಿಕ ಧಾರ್ಮಿಕ ಟ್ರಸ್ಟ್ • ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ರಸೀದಿ"
              )}
            </p>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
