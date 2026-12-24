"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Clock,
  HeartHandshake,
  Images,
  Info,
} from "lucide-react";
import type { EventItem } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import {
  formatScheduledOccurrenceLabel,
  getNextScheduledOccurrence,
  SCHEDULE_UPDATING_FALLBACK,
} from "@/utils/eventSchedule";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";
import SocialIcon from "@/components/SocialIcon";

interface TimeLeft {
  days: number;
  hours: number;
  minutes: number;
  seconds: number;
  isPast: boolean;
}

function getTimeLeft(isoDate: string, nowMs: number | null): TimeLeft | null {
  if (nowMs === null) return null;
  const targetMs = new Date(isoDate).getTime();
  if (Number.isNaN(targetMs)) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  const diff = targetMs - nowMs;
  if (diff <= 0) {
    return { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true };
  }
  return {
    days: Math.floor(diff / (1000 * 60 * 60 * 24)),
    hours: Math.floor((diff / (1000 * 60 * 60)) % 24),
    minutes: Math.floor((diff / (1000 * 60)) % 60),
    seconds: Math.floor((diff / 1000) % 60),
    isPast: false,
  };
}

interface EventDetailClientProps {
  event: EventItem;
}

export default function EventDetailClient({ event }: EventDetailClientProps) {
  const { t } = useLanguage();
  const [nowMs, setNowMs] = useState<number | null>(null);

  useEffect(() => {
    const initialTickId = window.setTimeout(() => {
      setNowMs(Date.now());
    }, 0);
    const timerId = window.setInterval(() => {
      setNowMs(Date.now());
    }, 1000);
    return () => {
      window.clearTimeout(initialTickId);
      window.clearInterval(timerId);
    };
  }, []);

  const hasRecurringSchedule = Boolean(event.recurringSchedule?.length);
  const nextOccurrence =
    hasRecurringSchedule && event.recurringSchedule && nowMs !== null
      ? getNextScheduledOccurrence(event.recurringSchedule, nowMs)
      : null;
  const allScheduledDatesPassed =
    hasRecurringSchedule && nowMs !== null && nextOccurrence === null;

  const formattedOccurrence = nextOccurrence
    ? formatScheduledOccurrenceLabel(nextOccurrence)
    : null;

  const activeSubtitleEn = allScheduledDatesPassed
    ? SCHEDULE_UPDATING_FALLBACK.en
    : formattedOccurrence
      ? formattedOccurrence.en
      : event.dateLabel;
  const activeSubtitleKn = allScheduledDatesPassed
    ? SCHEDULE_UPDATING_FALLBACK.kn
    : formattedOccurrence
      ? formattedOccurrence.kn
      : event.dateLabelKn;

  const activeIsoDate = nextOccurrence ? nextOccurrence.date : event.isoDate;
  const countdown = allScheduledDatesPassed
    ? { days: 0, hours: 0, minutes: 0, seconds: 0, isPast: true }
    : getTimeLeft(activeIsoDate, nowMs);
  const eventOrigin = `/events/${event.slug}`;
  const isCategoryRoute =
    event.galleryCategory === "varshik-pooja" ||
    event.galleryCategory === "navaratri" ||
    event.galleryCategory === "temple-moments";
  const galleryPhotosHref = isCategoryRoute
    ? `/gallery/${event.galleryCategory}?from=${eventOrigin}`
    : `/gallery?category=${event.galleryCategory}&from=${eventOrigin}`;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F5EED1] text-[#1C1C1C]">
      <Header />

      <PageHeader
        backHref="/#festivals"
        backLabelEn="Back to Events"
        backLabelKn="ಉತ್ಸವಗಳಿಗೆ ಹಿಂತಿರುಗಿ"
        eyebrowEn={event.badge}
        eyebrowKn={event.badgeKn}
        titleEn={event.title}
        titleKn={event.titleKn}
        subtitleEn={activeSubtitleEn}
        subtitleKn={activeSubtitleKn}
      />

      <main className="flex-1 min-w-0 max-w-full py-6 sm:py-10 md:py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Card 1: Invitation Banner + Live IST Countdown */}
          <Reveal variant="card-open" delay={0}>
            <div className="temple-card overflow-hidden p-5 sm:p-8 space-y-6">
              {/* Full 4:3 Invitation Banner */}
              <div className="group relative aspect-[4/3] w-full max-w-2xl mx-auto rounded-2xl overflow-hidden shadow-lg border-2 border-[#E5D3A3] bg-[#FFF6DC] [@media(max-height:500px)]:max-h-[55vh]">
                <Image
                  src={event.image}
                  alt={t(event.title, event.titleKn)}
                  fill
                  priority
                  sizes="(max-width: 768px) 100vw, 672px"
                  className="object-cover object-center [@media(max-height:500px)]:object-top transition-transform duration-700 ease-out group-hover:scale-105 group-hover:translate-x-1"
                />
              </div>

              {/* Live Automatic IST Countdown Timer */}
              <div className="max-w-xl mx-auto rounded-2xl bg-[#6A0D01] text-[#FFFDF8] p-4 sm:p-6 border-2 border-[#F0AE3B]/80 shadow-md space-y-3">
                <div className="flex items-center justify-center gap-2 text-xs sm:text-sm font-bold uppercase tracking-wider text-[#F0AE3B]">
                  <Clock className="w-4 h-4 text-[#F0AE3B] shrink-0" />
                  <span>
                    {t("Live Countdown (IST)", "ನೇರ ಕ್ಷಣಗಣನೆ (ಭಾರತೀಯ ಸಮಯ)")}
                  </span>
                </div>

                {formattedOccurrence && (
                  <p className="text-center text-xs sm:text-sm font-semibold text-[#FFFDF8]/95 leading-snug">
                    {t(formattedOccurrence.en, formattedOccurrence.kn)}
                  </p>
                )}

                {countdown?.isPast ? (
                  <div className="rounded-xl bg-[#520a01]/80 border border-[#F0AE3B]/50 py-3 px-4 text-center text-sm sm:text-base font-bold text-[#F0AE3B]">
                    {allScheduledDatesPassed
                      ? t(
                          SCHEDULE_UPDATING_FALLBACK.en,
                          SCHEDULE_UPDATING_FALLBACK.kn
                        )
                      : t(event.pastLabel, event.pastLabelKn)}
                  </div>
                ) : (
                  <div className="grid grid-cols-4 gap-2 sm:gap-3 text-center">
                    {[
                      {
                        label: t("Days", "ದಿನಗಳು"),
                        value: countdown ? countdown.days : "--",
                      },
                      {
                        label: t("Hrs", "ಗಂಟೆ"),
                        value: countdown ? countdown.hours : "--",
                      },
                      {
                        label: t("Mins", "ನಿಮಿಷ"),
                        value: countdown ? countdown.minutes : "--",
                      },
                      {
                        label: t("Secs", "ಸೆಕೆಂಡ್"),
                        value: countdown ? countdown.seconds : "--",
                      },
                    ].map((unit) => (
                      <div
                        key={unit.label}
                        className="rounded-xl bg-[#520a01]/85 border border-[#F0AE3B]/45 py-3 px-1.5 sm:px-3"
                      >
                        <div className="text-xl sm:text-3xl font-extrabold text-[#F0AE3B] font-mono">
                          {typeof unit.value === "number"
                            ? String(unit.value).padStart(2, "0")
                            : unit.value}
                        </div>
                        <div className="mt-1 text-[11px] sm:text-xs font-semibold uppercase text-[#FFFDF8]/90 leading-snug">
                          {unit.label}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </Reveal>

          {/* Card 2: Full Spiritual Description */}
          <Reveal variant="card-open" delay={0.08}>
            <div className="temple-card p-5 sm:p-7 space-y-2.5">
              <h2 className="text-sm font-bold uppercase tracking-wider text-[#6A0D01]">
                {t("About This Celebration", "ಉತ್ಸವದ ಮಹತ್ವ ಮತ್ತು ವಿವರ")}
              </h2>
              <p className="text-sm sm:text-base text-[#4A2511]/90 leading-relaxed break-words">
                {t(event.fullDescription, event.fullDescriptionKn)}
              </p>
            </div>
          </Reveal>

          {/* Card 3: Structured Programme Schedule Timeline */}
          <Reveal variant="card-open" delay={0.08}>
            <div className="temple-card p-5 sm:p-7 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h2 className="text-lg sm:text-xl font-bold text-[#6A0D01] leading-snug">
                  {t("Programme Schedule", "ಪೂಜಾ ಕಾರ್ಯಕ್ರಮದ ವೇಳಾಪಟ್ಟಿ")}
                </h2>
              </div>

              {event.scheduleDisclaimer && event.scheduleDisclaimerKn && (
                <div className="flex items-start gap-2.5 rounded-xl bg-[#FFF6DC] border border-[#E5D3A3] px-4 py-3 text-xs sm:text-sm font-medium text-[#6A0D01] leading-relaxed">
                  <Info className="w-4 h-4 text-[#9A7214] shrink-0 mt-0.5" />
                  <span className="break-words">
                    {t(event.scheduleDisclaimer, event.scheduleDisclaimerKn)}
                  </span>
                </div>
              )}

              <ol className="relative border-l-2 border-[#E5D3A3] ml-3 space-y-5 pl-6">
                {event.schedule.map((item, idx) => (
                  <li key={`${event.slug}-step-${idx}`} className="relative">
                    <span
                      aria-hidden="true"
                      className="absolute -left-[31px] top-1.5 w-3.5 h-3.5 rounded-full bg-[#F0AE3B] border-2 border-[#6A0D01] shadow-sm"
                    />
                    <div className="rounded-2xl bg-[#FAF7F2] border border-[#E5D3A3] p-4 space-y-1.5">
                      <span className="inline-flex items-center gap-1.5 rounded-full bg-[#6A0D01] text-[#FFFDF8] px-3 py-0.5 text-xs font-bold">
                        <Clock className="w-3 h-3 text-[#F0AE3B] shrink-0" />
                        <span>{t(item.time, item.timeKn)}</span>
                      </span>
                      <h3 className="text-sm sm:text-base font-bold text-[#1C1C1C] leading-snug break-words">
                        {t(item.title, item.titleKn)}
                      </h3>
                      <p className="text-xs sm:text-sm text-[#4A2511]/90 leading-relaxed break-words">
                        {t(item.note, item.noteKn)}
                      </p>
                    </div>
                  </li>
                ))}
              </ol>
            </div>
          </Reveal>

          {/* Card 4: Action Buttons (Offer Seva, Inquire on WhatsApp, View Previous Year Photos ->) */}
          <Reveal variant="card-open" delay={0.08}>
            <div className="temple-card p-5 sm:p-7 space-y-3">
              <div className="flex flex-col sm:flex-row gap-3">
                <Link
                  href={`/donate/seva?from=${eventOrigin}`}
                  className="flex-1 btn-temple-primary btn-gold-shimmer text-sm sm:text-base text-center leading-snug [@media(max-height:500px)]:min-h-[40px] [@media(max-height:500px)]:py-2"
                >
                  <HeartHandshake className="w-5 h-5 shrink-0" />
                  <span>{t(event.ctaLabel, event.ctaLabelKn)}</span>
                </Link>

                <a
                  href="https://wa.me/919820790032"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 min-h-[48px] [@media(max-height:500px)]:min-h-[40px] [@media(max-height:500px)]:py-2 rounded-xl bg-[#15803D] hover:bg-[#166534] text-white font-semibold px-5 py-3 text-sm sm:text-base shadow-sm active:scale-[0.98] transition-all text-center leading-snug"
                >
                  <SocialIcon platform="whatsapp" className="w-5 h-5 shrink-0" />
                  <span>
                    {t("Inquire on WhatsApp", "ವಾಟ್ಸಾಪ್‌ನಲ್ಲಿ ವಿಚಾರಿಸಿ")}
                  </span>
                </a>
              </div>

              <Link
                href={galleryPhotosHref}
                className="btn-temple-secondary w-full text-sm sm:text-base text-center leading-snug [@media(max-height:500px)]:min-h-[40px] [@media(max-height:500px)]:py-2"
              >
                <Images className="w-4 h-4 shrink-0" />
                <span>
                  {t(
                    "View Previous Year Photos →",
                    "ಹಿಂದಿನ ವರ್ಷದ ಚಿತ್ರಗಳನ್ನು ನೋಡಿ →"
                  )}
                </span>
              </Link>
            </div>
          </Reveal>
        </div>
      </main>

      <Footer />
    </div>
  );
}
