"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Calendar, Sparkles } from "lucide-react";
import { eventsData, siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import {
  formatScheduledOccurrenceLabel,
  getNextScheduledOccurrence,
  SCHEDULE_UPDATING_FALLBACK,
} from "@/utils/eventSchedule";
import Reveal from "@/components/Reveal";
import SectionDividerBanner from "@/components/SectionDividerBanner";

export default function EventsSection() {
  const { t } = useLanguage();
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const initialTickId = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const timerId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 60_000);
    return () => {
      window.clearTimeout(initialTickId);
      window.clearInterval(timerId);
    };
  }, []);

  return (
    <section
      aria-label={t(
        "Upcoming Temple Festivals & Events",
        "ಶ್ರೀ ಕ್ಷೇತ್ರದ ಮುಂಬರುವ ಉತ್ಸವಗಳು ಮತ್ತು ವಿಶೇಷ ಪೂಜೆಗಳು"
      )}
      className="bg-[#F5EED1] text-[#1C1C1C]"
    >
      <SectionDividerBanner
        id="events"
        secondaryAnchorId="festivals"
        eyebrowEn="Annual Utsavas & Sevas"
        eyebrowKn="ವಾರ್ಷಿಕ ಉತ್ಸವಗಳು ಮತ್ತು ಸೇವೆಗಳು"
        titleEn="Upcoming Temple Festivals & Events"
        titleKn="ಶ್ರೀ ಕ್ಷೇತ್ರದ ಮುಂಬರುವ ಉತ್ಸವಗಳು ಮತ್ತು ವಿಶೇಷ ಪೂಜೆಗಳು"
        subtitleEn={`Sacred annual celebrations and monthly festivals observed at ${siteData.shortName}.`}
        subtitleKn={`${siteData.shortNameKn} ಕ್ಷೇತ್ರದಲ್ಲಿ ಆಚರಿಸಲಾಗುವ ವಾರ್ಷಿಕ ಮಹೋತ್ಸವಗಳು ಹಾಗೂ ಮಾಸಿಕ ವಿಶೇಷ ಸೇವೆಗಳು.`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16">
        {/* 3-Column Invitation Cards Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-stretch">
          {eventsData.map((event, index) => {
            let resolvedDateEn = event.dateLabel;
            let resolvedDateKn = event.dateLabelKn;

            if (event.recurringSchedule && nowMs !== null) {
              const nextOccurrence = getNextScheduledOccurrence(
                event.recurringSchedule,
                nowMs
              );
              if (nextOccurrence) {
                const formatted =
                  formatScheduledOccurrenceLabel(nextOccurrence);
                resolvedDateEn = formatted.en;
                resolvedDateKn = formatted.kn;
              } else {
                resolvedDateEn = SCHEDULE_UPDATING_FALLBACK.en;
                resolvedDateKn = SCHEDULE_UPDATING_FALLBACK.kn;
              }
            }

            return (
              <Reveal key={event.slug} variant="card-open" delay={index * 0.1} className="h-full">
                <div className="group min-w-0 flex flex-col h-full temple-card-interactive overflow-hidden">
                  {/* Clickable Card Image & Text Body -> /events/[slug] */}
                  <Link
                    href={`/events/${event.slug}`}
                    className="flex flex-col flex-1 focus:outline-none focus:ring-2 focus:ring-[#6A0D01]"
                  >
                    <div className="relative aspect-[4/3] w-full overflow-hidden bg-[#FFF6DC]">
                      <Image
                        src={event.image}
                        alt={t(event.title, event.titleKn)}
                        fill
                        sizes="(max-width: 1024px) 100vw, 33vw"
                        className="object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110 group-hover:translate-x-1"
                      />
                      <div className="absolute top-3 left-3">
                        <span className="inline-flex items-center gap-1 rounded-full bg-[#6A0D01]/95 backdrop-blur-sm px-3 py-1 text-xs font-bold text-[#FFFDF8] border border-[#F0AE3B]/60 shadow-sm">
                          <Sparkles className="w-3 h-3 text-[#F0AE3B] shrink-0" />
                          <span>{t(event.badge, event.badgeKn)}</span>
                        </span>
                      </div>
                    </div>

                    <div className="p-5 sm:p-6 pb-3 space-y-2.5">
                      <div className="inline-flex items-start gap-1.5 text-xs font-bold text-[#6A0D01] leading-relaxed min-w-0">
                        <Calendar className="w-3.5 h-3.5 text-[#9A7214] shrink-0 mt-0.5" />
                        <span className="min-w-0 break-words">
                          {t(resolvedDateEn, resolvedDateKn)}
                        </span>
                      </div>

                      <h3 className="text-lg font-bold text-[#1C1C1C] group-hover:text-[#6A0D01] transition-colors duration-200 leading-snug break-words">
                        {t(event.title, event.titleKn)}
                      </h3>

                      <p className="text-sm text-[#4A2511]/90 leading-relaxed line-clamp-2 break-words">
                        {t(event.shortInviteNote, event.shortInviteNoteKn)}
                      </p>
                    </div>
                  </Link>

                  {/* Unified Maroon Bottom Details Button */}
                  <div className="px-5 sm:px-6 pb-5 sm:pb-6 pt-2 mt-auto">
                    <Link
                      href={`/events/${event.slug}`}
                      className="btn-temple-maroon w-full text-sm text-center leading-snug border border-[#F0AE3B]/60"
                    >
                      {t(
                        "Click for More Details →",
                        "ಹೆಚ್ಚಿನ ವಿವರಗಳಿಗಾಗಿ ಕ್ಲಿಕ್ ಮಾಡಿ →"
                      )}
                    </Link>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </div>
    </section>
  );
}
