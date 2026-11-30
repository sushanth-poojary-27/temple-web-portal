"use client";

import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  CheckCircle2,
  Flame,
  HeartHandshake,
  Images,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { sevaList, siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";

const FEATURED_SEVA_IDS = [
  "kunkumarchane",
  "huvina-pooja",
  "hunnime-pooja",
  "alankara-pooja",
];

const QUICK_TRUST_TIERS = ["₹501", "₹1,001", "₹2,501"];

export default function DonationSection() {
  const { t } = useLanguage();

  const featuredSevas = FEATURED_SEVA_IDS.map((id) =>
    sevaList.find((item) => item.id === id)
  ).filter((item): item is (typeof sevaList)[number] => Boolean(item));

  const minSevaPrice = Math.min(...sevaList.map((s) => s.price));

  return (
    <section
      id="donate"
      className="scroll-mt-24 py-12 md:py-18 bg-[#FAF7F2] border-y border-[#C59B27]/40 text-[#2B1810]"
    >
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 sm:space-y-10">
        {/* Section Heading */}
        <div className="text-center max-w-2xl mx-auto space-y-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F0E2] px-3.5 py-1 text-xs font-bold uppercase tracking-wider text-[#7A1C1C] border border-[#C59B27]/65">
            <HeartHandshake className="w-3.5 h-3.5 text-[#9A7214]" />
            <span>
              {t("SACRED OFFERINGS & SUPPORT", "ಸೇವಾ ಕೈಂಕರ್ಯ ಮತ್ತು ದೇಣಿಗೆ")}
            </span>
          </span>
          <h2 className="text-2xl sm:text-3xl md:text-4xl font-extrabold text-[#7A1C1C] leading-snug break-words">
            {t(
              "Seva Booking & Temple Donations",
              "ಆನ್‌ಲೈನ್ ಸೇವಾ ನೋಂದಣಿ ಮತ್ತು ದೇಣಿಗೆ ಸಮರ್ಪಣೆ"
            )}
          </h2>
          <p className="text-sm sm:text-base text-[#4A2511]/90 leading-relaxed break-words">
            {t(
              `Offer sacred Sevas to Goddess Durgaparameshwari or support student education and Annadana at ${siteData.shortName}.`,
              `${siteData.shortNameKn} ಕ್ಷೇತ್ರದಲ್ಲಿ ಶ್ರೀ ದೇವಿಗೆ ಪೂಜಾ ಸೇವೆ ಸಲ್ಲಿಸಿ ಅಥವಾ ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಅನ್ನದಾನ ಸೇವೆಗೆ ಕೈಜೋಡಿಸಿ.`
            )}
          </p>
        </div>

        {/* 2-Column High-Impact Sacred Action Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 lg:gap-8 items-stretch">
          {/* Card 1: Book a Seva -> /donate/seva */}
          <article
            id="seva-form"
            className="scroll-mt-24 rounded-2xl bg-[#FFFDF8] border-2 border-[#C59B27]/60 shadow-md hover:shadow-xl hover:border-[#7A1C1C]/75 transition-all duration-300 overflow-hidden flex flex-col justify-between"
          >
            <div>
              {/* Maroon & Gold Ritual Header Strip */}
              <div className="bg-[#7A1C1C] border-b-2 border-[#C59B27] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F4D078]">
                  <Flame className="w-4 h-4 shrink-0" />
                  <span>
                    {t(
                      `TEMPLE RITUALS • ${sevaList.length} SEVAS`,
                      `ಪೂಜಾ ಸೇವೆಗಳು • ${sevaList.length} ಸೇವೆಗಳು`
                    )}
                  </span>
                </span>
                <span className="rounded-full bg-[#FFFDF8]/15 border border-[#C59B27]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDF7] whitespace-nowrap">
                  {t(
                    `From ₹${minSevaPrice}`,
                    `₹${minSevaPrice} ರಿಂದ ಪ್ರಾರಂಭ`
                  )}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-7 space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#7A1C1C] leading-snug">
                    {t("Book a Seva", "ಪೂಜಾ ಸೇವೆ ಕಾಯ್ದಿರಿಸಿ")}
                  </h3>
                  <p className="text-sm sm:text-base text-[#4A2511]/90 leading-relaxed">
                    {t(
                      "Perform Sankalpa poojas in your family's name on your chosen auspicious date at Ullur Sannidhana.",
                      "ನಿಮ್ಮ ಆಯ್ಕೆಯ ಶುಭ ದಿನಾಂಕದಂದು ನಿಮ್ಮ ಕುಟುಂಬದ ಹೆಸರಿನಲ್ಲಿ ಉಳ್ಳೂರು ಸನ್ನಿಧಾನದಲ್ಲಿ ಸಂಕಲ್ಪ ಪೂಜೆ ನೆರವೇರಿಸಿ."
                    )}
                  </p>
                </div>

                {/* Exact Seva Pricing Badges from sevaList */}
                <div className="space-y-2">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A7214]">
                    {t("Popular Seva Offerings", "ಪ್ರಮುಖ ಪೂಜಾ ಸೇವೆಗಳು")}
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {featuredSevas.map((seva) => (
                      <span
                        key={seva.id}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#FDF8EE] border border-[#C59B27]/55 px-2.5 py-1 text-xs font-bold text-[#2B1810]"
                      >
                        <span>{t(seva.name, seva.nameKn)}</span>
                        <span className="text-[#7A1C1C]">
                          ₹{seva.price.toLocaleString("en-IN")}
                        </span>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Warm Gold Highlight Pill */}
                <div className="inline-flex items-center gap-2 rounded-full bg-[#F7F0E2] border border-[#C59B27]/80 px-3.5 py-1.5 text-xs sm:text-sm font-bold text-[#7A1C1C]">
                  <Sparkles className="w-4 h-4 text-[#9A7214] shrink-0" />
                  <span>
                    {t(
                      "Includes Sacred Prasadam Dispatch",
                      "ಪವಿತ್ರ ಪ್ರಸಾದವನ್ನು ಅಂಚೆ ಮೂಲಕ ಕಳುಹಿಸಲಾಗುವುದು"
                    )}
                  </span>
                </div>
              </div>
            </div>

            {/* Card Footer CTA */}
            <div className="px-5 sm:px-7 pb-6 pt-2">
              <Link
                href="/donate/seva"
                className="group w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1C1C] hover:bg-[#5E1414] active:scale-[0.99] px-6 py-3 text-sm sm:text-base font-bold text-[#FFFDF7] border-2 border-[#C59B27]/85 shadow-sm transition-colors"
              >
                <span>
                  {t("Book a Seva Online", "ಆನ್‌ಲೈನ್ ಮೂಲಕ ಸೇವೆ ಕಾಯ್ದಿರಿಸಿ")}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>
            </div>
          </article>

          {/* Card 2: Education & General Trust Fund -> /donate/education-trust */}
          <article
            id="donate-form"
            className="scroll-mt-24 rounded-2xl bg-[#FFFDF8] border-2 border-[#C59B27]/60 shadow-md hover:shadow-xl hover:border-[#7A1C1C]/75 transition-all duration-300 overflow-hidden flex flex-col justify-between"
          >
            <div>
              {/* Maroon & Gold Welfare Header Strip */}
              <div className="bg-[#7A1C1C] border-b-2 border-[#C59B27] px-5 sm:px-6 py-3.5 flex items-center justify-between gap-3">
                <span className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-[#F4D078]">
                  <BookOpen className="w-4 h-4 shrink-0" />
                  <span>
                    {t(
                      "VIDYANIDHI & ANNADANA",
                      "ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಅನ್ನದಾನ"
                    )}
                  </span>
                </span>
                <span className="rounded-full bg-[#FFFDF8]/15 border border-[#C59B27]/70 px-2.5 py-0.5 text-[11px] font-bold text-[#FFFDF7] whitespace-nowrap">
                  {t("Any Amount", "ಯಾವುದೇ ಮೊತ್ತ")}
                </span>
              </div>

              {/* Card Body */}
              <div className="p-5 sm:p-7 space-y-4">
                <div className="space-y-1.5">
                  <h3 className="text-xl sm:text-2xl font-extrabold text-[#7A1C1C] leading-snug">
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
                      className="inline-flex items-center gap-1.5 rounded-full bg-[#F7F0E2] border border-[#C59B27]/70 px-3 py-1 text-xs font-bold text-[#7A1C1C]"
                    >
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                      <span>{t(pill.en, pill.kn)}</span>
                    </span>
                  ))}
                </div>

                {/* Quick Contribution Reference Tiers */}
                <div className="space-y-1.5">
                  <p className="text-[11px] font-bold uppercase tracking-wider text-[#9A7214]">
                    {t(
                      "Quick Contribution Options",
                      "ದೇಣಿಗೆ ಮೊತ್ತದ ಆಯ್ಕೆಗಳು"
                    )}
                  </p>
                  <div className="flex flex-wrap items-center gap-2">
                    {QUICK_TRUST_TIERS.map((tier) => (
                      <span
                        key={tier}
                        className="inline-flex items-center rounded-lg bg-[#FDF8EE] border border-[#C59B27]/55 px-3 py-1 text-xs font-extrabold text-[#2B1810]"
                      >
                        {tier}
                      </span>
                    ))}
                    <span className="inline-flex items-center rounded-lg bg-[#FDF8EE] border border-[#C59B27]/55 px-3 py-1 text-xs font-bold text-[#7A1C1C]">
                      {t("Custom", "ಇಚ್ಛೆಯ ಮೊತ್ತ")}
                    </span>
                  </div>
                </div>
              </div>
            </div>

            {/* Card Footer: Primary Maroon CTA + Secondary Vidyanidhi Gallery Link */}
            <div className="px-5 sm:px-7 pb-6 pt-2 space-y-2.5">
              <Link
                href="/donate/education-trust"
                className="group w-full min-h-[48px] inline-flex items-center justify-center gap-2 rounded-xl bg-[#7A1C1C] hover:bg-[#5E1414] active:scale-[0.99] px-6 py-3 text-sm sm:text-base font-bold text-[#FFFDF7] border-2 border-[#C59B27]/85 shadow-sm transition-colors"
              >
                <span>
                  {t("Contribute to Trust Fund", "ಟ್ರಸ್ಟ್ ನಿಧಿಗೆ ದೇಣಿಗೆ ನೀಡಿ")}
                </span>
                <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
              </Link>

              <Link
                href="/gallery/temple-moments/Donation-social-help"
                className="group w-full min-h-[44px] inline-flex items-center justify-center gap-1.5 rounded-xl bg-[#FDF8EE] hover:bg-[#F3E9D4] border border-[#C59B27]/65 hover:border-[#7A1C1C] px-4 py-2 text-xs sm:text-sm font-bold text-[#7A1C1C] transition-colors text-center"
              >
                <Images className="w-4 h-4 text-[#9A7214] shrink-0" />
                <span>
                  {t(
                    "View Vidyanidhi & Social Service Photos",
                    "ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಸಮಾಜ ಸೇವೆಯ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ"
                  )}
                </span>
                <ArrowRight className="w-3.5 h-3.5 shrink-0 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </div>
          </article>
        </div>

        {/* Dignified Trust Transparency Notice Pill */}
        <div className="rounded-2xl bg-[#FFFDF8] border border-[#C59B27]/60 px-4 sm:px-6 py-3.5 shadow-xs flex items-center justify-center gap-2.5 text-center">
          <ShieldCheck className="w-4 h-4 text-[#9A7214] shrink-0 hidden sm:inline-block" />
          <p className="text-xs sm:text-sm font-semibold text-[#4A2511] leading-relaxed">
            {t(
              "Registered Public Charitable Trust • Instant Digital Receipt • Note: Contributions are not eligible for Section 80G tax exemption.",
              "ನೋಂದಾಯಿತ ಸಾರ್ವಜನಿಕ ಧಾರ್ಮಿಕ ಟ್ರಸ್ಟ್ • ತಕ್ಷಣದ ಡಿಜಿಟಲ್ ರಸೀದಿ • ಸೂಚನೆ: ದೇಣಿಗೆಗಳಿಗೆ ಆದಾಯ ತೆರಿಗೆ ಕಾಯ್ದೆಯ ಸೆಕ್ಷನ್ 80G ವಿನಾಯಿತಿ ಅನ್ವಯಿಸುವುದಿಲ್ಲ."
            )}
          </p>
        </div>
      </div>
    </section>
  );
}
