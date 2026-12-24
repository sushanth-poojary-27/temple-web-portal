"use client";

import {
  COMMITTEE_TERM_META,
  type ResolvedCommitteeSection,
} from "@/data/committee";
import { useLanguage } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import CommitteeMemberCard from "@/components/CommitteeMemberCard";

interface CommitteePageClientProps {
  sections: ResolvedCommitteeSection[];
}

export default function CommitteePageClient({
  sections,
}: CommitteePageClientProps) {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F5EED1] text-[#1C1C1C]">
      <Header />

      <PageHeader
        backHref="/#committee"
        backLabelEn="Back to Home"
        backLabelKn="ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ"
        eyebrowEn="TRUST MANAGEMENT & CLERGY"
        eyebrowKn="ಆಡಳಿತ ಮಂಡಳಿ ಮತ್ತು ಅರ್ಚಕ ವೃಂದ"
        titleEn="Managing Committee & Temple Priests"
        titleKn="ವ್ಯವಸ್ಥಾಪನಾ ಸಮಿತಿ ಮತ್ತು ಪ್ರಧಾನ ಅರ್ಚಕರು"
        subtitleEn={COMMITTEE_TERM_META.termFullBadge}
        subtitleKn={COMMITTEE_TERM_META.termFullBadgeKn}
      />

      <main className="flex-1 min-w-0 max-w-full py-6 sm:py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-3.5 sm:px-6 lg:px-8 space-y-10 sm:space-y-12">

          {/* 4 Directly Visible Subsections on Scroll */}
          <div className="space-y-10 sm:space-y-12">
            {sections.map((section) => {
              const isWomensSection =
                section.id === "womens-wing-and-advisory";

              if (isWomensSection) {
                const womensWingMembers = section.members.filter(
                  (m) => m.subGroup === "womens-wing"
                );
                const advisoryMembers = section.members.filter(
                  (m) => m.subGroup === "advisory-committee"
                );

                return (
                  <section
                    key={section.id}
                    aria-labelledby={`heading-${section.id}`}
                    className="space-y-5"
                  >
                    <div className="border-b border-[#E5D3A3] pb-3 space-y-1">
                      <h2
                        id={`heading-${section.id}`}
                        className="text-xl sm:text-2xl font-extrabold text-[#6A0D01] leading-snug"
                      >
                        {t(section.title, section.titleKn)}
                      </h2>
                      <p className="text-xs sm:text-sm text-[#4A2511]/85 leading-relaxed">
                        {t(section.subtitle, section.subtitleKn)}
                      </p>
                    </div>

                    {/* Subtle Sub-Group 1: Women's Wing */}
                    <div className="space-y-3">
                      <div className="flex items-center gap-2">
                        <span className="inline-block rounded-full bg-[#7A1C1C]/10 border border-[#C59B27]/60 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-[#7A1C1C]">
                          {t("Women's Wing", "ಮಹಿಳಾ ವಿಭಾಗ")}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 [@media(orientation:landscape)_and_(max-height:500px)]:grid-cols-4 gap-4 sm:gap-5 [@media(orientation:landscape)_and_(max-height:500px)]:gap-2.5 items-stretch">
                        {womensWingMembers.map((member, idx) => (
                          <Reveal
                            key={member.id}
                            variant="up"
                            delay={(idx % 4) * 0.08}
                            className="h-full flex flex-col"
                          >
                            <CommitteeMemberCard member={member} showSubGroupLabel />
                          </Reveal>
                        ))}
                      </div>
                    </div>

                    {/* Subtle Sub-Group 2: Advisory Committee */}
                    <div className="space-y-3 pt-2">
                      <div className="flex items-center gap-2">
                        <span className="inline-block rounded-full bg-[#7A1C1C]/10 border border-[#C59B27]/60 px-3 py-0.5 text-xs font-bold uppercase tracking-wide text-[#7A1C1C]">
                          {t(
                            "Women's Advisory Committee",
                            "ಮಹಿಳಾ ಸಲಹಾ ಸಮಿತಿ"
                          )}
                        </span>
                      </div>
                      <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 [@media(orientation:landscape)_and_(max-height:500px)]:grid-cols-4 gap-4 sm:gap-5 [@media(orientation:landscape)_and_(max-height:500px)]:gap-2.5 items-stretch">
                        {advisoryMembers.map((member, idx) => (
                          <Reveal
                            key={member.id}
                            variant="up"
                            delay={(idx % 4) * 0.08}
                            className="h-full flex flex-col"
                          >
                            <CommitteeMemberCard member={member} showSubGroupLabel />
                          </Reveal>
                        ))}
                      </div>
                    </div>
                  </section>
                );
              }

              return (
                <section
                  key={section.id}
                  aria-labelledby={`heading-${section.id}`}
                  className="space-y-4"
                >
                  <div className="border-b border-[#E5D3A3] pb-3 space-y-1">
                    <h2
                      id={`heading-${section.id}`}
                      className="text-xl sm:text-2xl font-extrabold text-[#6A0D01] leading-snug"
                    >
                      {t(section.title, section.titleKn)}
                    </h2>
                    <p className="text-xs sm:text-sm text-[#4A2511]/85 leading-relaxed">
                      {t(section.subtitle, section.subtitleKn)}
                    </p>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 [@media(orientation:landscape)_and_(max-height:500px)]:grid-cols-4 gap-4 sm:gap-5 [@media(orientation:landscape)_and_(max-height:500px)]:gap-2.5 items-stretch">
                    {section.members.map((member, idx) => (
                      <Reveal
                        key={member.id}
                        variant="up"
                        delay={(idx % 4) * 0.08}
                        className="h-full flex flex-col"
                      >
                        <CommitteeMemberCard member={member} />
                      </Reveal>
                    ))}
                  </div>
                </section>
              );
            })}
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
