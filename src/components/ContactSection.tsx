"use client";

import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  ArrowUpRight,
  Check,
  Clock,
  Copy,
  Mail,
  MapPin,
  Navigation,
  Phone,
  ShieldCheck,
  Star,
} from "lucide-react";
import { GOOGLE_REVIEW_URL, siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import {
  TEMPLE_EMAIL_MAILTO,
  TEMPLE_GMAIL_COMPOSE_URL,
  copyTextSafe,
  isMobileOrTouchDevice,
} from "@/lib/emailAction";
import SocialIcon from "@/components/SocialIcon";
import Reveal from "@/components/Reveal";
import SectionDividerBanner from "@/components/SectionDividerBanner";

export default function ContactSection() {
  const { t } = useLanguage();
  const [emailCopied, setEmailCopied] = useState(false);
  const [gmailToastVisible, setGmailToastVisible] = useState(false);
  const toastTimerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (toastTimerRef.current !== null) {
        window.clearTimeout(toastTimerRef.current);
      }
    };
  }, []);

  const handleCopyEmail = async () => {
    const copied = await copyTextSafe(siteData.contact.emailDisplay);
    if (copied) {
      setEmailCopied(true);
      window.setTimeout(() => setEmailCopied(false), 2000);
    }
  };

  const handleEmailOfficeClick = (e: MouseEvent<HTMLAnchorElement>) => {
    if (isMobileOrTouchDevice()) {
      return;
    }

    e.preventDefault();
    window.open(TEMPLE_GMAIL_COMPOSE_URL, "_blank", "noopener,noreferrer");
    void copyTextSafe(siteData.contact.emailDisplay);

    setGmailToastVisible(true);
    if (toastTimerRef.current !== null) {
      window.clearTimeout(toastTimerRef.current);
    }
    toastTimerRef.current = window.setTimeout(() => {
      toastTimerRef.current = null;
      setGmailToastVisible(false);
    }, 3500);
  };

  return (
    <section
      aria-label={t(
        "Contact Us & Location",
        "ಸಂಪರ್ಕಿಸಿ ಮತ್ತು ಸ್ಥಳ"
      )}
      className="bg-[#F5EED1] text-[#1C1C1C]"
    >
      <SectionDividerBanner
        id="contact"
        eyebrowEn="Visit the Sannidhana"
        eyebrowKn="ಶ್ರೀ ಕ್ಷೇತ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಿ"
        titleEn="Contact Us & Location"
        titleKn="ಸಂಪರ್ಕಿಸಿ ಮತ್ತು ಸ್ಥಳ"
        subtitleEn={`Plan your visit to ${siteData.trustName} or reach out to the trust office for seva and temple inquiries.`}
        subtitleKn={`${siteData.trustNameKn} ಕ್ಷೇತ್ರಕ್ಕೆ ಭೇಟಿ ನೀಡಲು ಹಾಗೂ ಸೇವಾ ವಿವರಗಳಿಗಾಗಿ ಟ್ರಸ್ಟ್ ಕಚೇರಿಯನ್ನು ಸಂಪರ್ಕಿಸಿ.`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-14">
        {/* Single Unified 2-Column Card */}
        <Reveal variant="left-to-right" delay={0}>
          <div className="temple-card p-5 sm:p-7 lg:p-8">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
              {/* Left Column (lg:col-span-7): Contact, Hours & Social Buttons */}
              <div className="lg:col-span-7 min-w-0 space-y-4">
              {/* Regd. Pill + Temple Title */}
              <div className="space-y-1.5">
                <span className="inline-block rounded-full bg-[#F7F0E2] px-3 py-0.5 text-xs font-bold text-[#7A1C1C] border border-[#C59B27]/60">
                  {t("Regd. Trust 2008", "ನೋಂದಾಯಿತ ಟ್ರಸ್ಟ್ 2008")}
                </span>
                <h3 className="text-xl sm:text-2xl font-extrabold text-[#7A1C1C] leading-snug break-words">
                  {t(siteData.trustName, siteData.trustNameKn)}
                </h3>
              </div>

              {/* Streamlined 2-Row Address & Hours (Hairline Dividers — No Heavy Nested Sub-Boxes) */}
              <div className="border-y border-[#C59B27]/35 divide-y divide-[#C59B27]/30 text-sm text-[#2B1810]">
                {/* Row 1: Address + Plus Code */}
                <div className="py-3 flex items-start gap-3">
                  <MapPin className="w-4 h-4 text-[#9A7214] shrink-0 mt-1" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1C1C]">
                      {t("Temple Postal Address", "ಶ್ರೀ ಕ್ಷೇತ್ರದ ಅಂಚೆ ವಿಳಾಸ")}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#2B1810] leading-relaxed break-words">
                      {t(
                        "Post Kemundel, Ulluru Village, Yellur, Udupi – 574 119 • Plus Code: 5Q7W+92R",
                        "ಪೋಸ್ಟ್ ಕೆಮುಂಡೇಲ್, ಉಳ್ಳೂರು ಗ್ರಾಮ, ಎಲ್ಲೂರು, ಉಡುಪಿ – 574 119 • ಪ್ಲಸ್ ಕೋಡ್: 5Q7W+92R"
                      )}
                    </p>
                  </div>
                </div>

                {/* Row 2: Temple & Office Hours */}
                <div className="py-3 flex items-start gap-3">
                  <Clock className="w-4 h-4 text-[#9A7214] shrink-0 mt-1" />
                  <div className="min-w-0 flex-1">
                    <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1C1C]">
                      {t("Temple & Office Hours", "ದರ್ಶನ ಮತ್ತು ಕಚೇರಿ ಸಮಯ")}
                    </p>
                    <p className="text-xs sm:text-sm font-semibold text-[#2B1810] leading-relaxed break-words">
                      {t(
                        "Morning: 6:00 AM – 2:00 PM | Evening: 4:00 PM – 8:30 PM",
                        "ಬೆಳಿಗ್ಗೆ: 6:00 – ಮಧ್ಯಾಹ್ನ 2:00 | ಸಂಜೆ: 4:00 – ರಾತ್ರಿ 8:30"
                      )}
                    </p>
                  </div>
                </div>
              </div>

              {/* Tactile Contact Action Buttons */}
              <div className="space-y-2.5 pt-0.5 min-w-0">
                <div className="flex flex-col sm:flex-row sm:flex-wrap sm:items-center sm:justify-between gap-x-3 gap-y-1 min-w-0 max-w-full">
                  <p className="flex items-center gap-2 text-xs sm:text-sm font-bold text-[#4A1C1C] min-w-0 max-w-full">
                    <ShieldCheck className="w-4 h-4 text-[#9A7214] shrink-0" />
                    <span className="break-words">
                      {t(
                        `${siteData.supervisor.designation}: ${siteData.supervisor.name}`,
                        `${siteData.supervisor.designationKn}: ${siteData.supervisor.nameKn}`
                      )}
                    </span>
                  </p>
                  <span className="min-w-0 max-w-full text-xs font-medium text-[#6B4A35] break-all">
                    {siteData.contact.emailDisplay}
                  </span>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  {/* 1. Primary Maroon Call Button */}
                  <a
                    href="tel:+919820790032"
                    aria-label={t(
                      "Call Temple Office at +91 98207 90032",
                      "ಟ್ರಸ್ಟ್ ಕಚೇರಿಗೆ ಕರೆ ಮಾಡಿ +91 98207 90032"
                    )}
                    className="flex-1 sm:flex-initial btn-temple-maroon text-xs sm:text-sm px-4 py-2.5 border border-[#F0AE3B]/65"
                  >
                    <Phone className="w-4 h-4 text-[#F0AE3B] shrink-0" />
                    <span className="whitespace-nowrap">
                      {t("Call +91 98207 90032", "ಕರೆ ಮಾಡಿ +91 98207 90032")}
                    </span>
                  </a>

                  {/* 2. Primary Gold Email Button */}
                  <a
                    href={TEMPLE_EMAIL_MAILTO}
                    onClick={handleEmailOfficeClick}
                    aria-label={t(
                      `Email Temple Office at ${siteData.contact.emailDisplay}`,
                      `ಟ್ರಸ್ಟ್ ಕಚೇರಿಗೆ ಇಮೇಲ್ ಕಳುಹಿಸಿ ${siteData.contact.emailDisplay}`
                    )}
                    className="flex-1 sm:flex-initial btn-temple-primary text-xs sm:text-sm px-4 py-2.5 min-h-[44px]"
                  >
                    <Mail className="w-4 h-4 text-[#1C1C1C] shrink-0" />
                    <span className="whitespace-nowrap">
                      {t("Email Temple Office", "ಟ್ರಸ್ಟ್ ಕಚೇರಿಗೆ ಇಮೇಲ್")}
                    </span>
                  </a>

                  {/* Paired Compact Copy Email Button */}
                  <button
                    type="button"
                    onClick={handleCopyEmail}
                    aria-label={t(
                      `Copy email address ${siteData.contact.emailDisplay}`,
                      `ಇಮೇಲ್ ವಿಳಾಸ ನಕಲಿಸಿ ${siteData.contact.emailDisplay}`
                    )}
                    className="inline-flex items-center justify-center gap-1.5 min-h-[44px] rounded-xl border border-[#C59B27]/60 bg-[#FAF7F2] hover:bg-[#F3E9D4] hover:border-[#7A1C1C] active:scale-[0.99] px-3.5 py-2.5 text-xs font-bold text-[#4A1C1C] shadow-xs transition cursor-pointer"
                  >
                    {emailCopied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                        <span>{t("Copied", "ನಕಲಿಸಲಾಗಿದೆ")}</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                        <span>{t("Copy Email", "ಇಮೇಲ್ ನಕಲಿಸಿ")}</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Compact Tactile Social Buttons Below Hairline Divider */}
              <div className="border-t border-[#C59B27]/35 pt-4 space-y-2.5">
                <p className="text-[11px] font-bold uppercase tracking-wider text-[#7A1C1C]">
                  {t("CONNECT WITH US", "ನಮ್ಮೊಂದಿಗೆ ಸಂಪರ್ಕದಲ್ಲಿರಿ")}
                </p>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                  {siteData.socialLinks.map((item) => {
                    const isWhatsApp = item.id === "whatsapp";
                    return (
                      <a
                        key={item.id}
                        href={item.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={t(
                          `Follow ${siteData.shortName} on ${item.label}`,
                          `${siteData.shortNameKn} ${item.labelKn} ಪುಟಕ್ಕೆ ಭೇಟಿ ನೀಡಿ`
                        )}
                        className={`min-w-0 inline-flex items-center justify-center gap-2 min-h-[44px] px-3 rounded-xl border font-semibold text-sm shadow-xs active:scale-[0.98] transition ${
                          isWhatsApp
                            ? "border-[#15803D] bg-[#15803D] text-white hover:bg-[#166534]"
                            : "border-[#E5D3A3] bg-[#FFFDF8] text-[#6A0D01] hover:border-[#6A0D01] hover:bg-[#FFF6DC]"
                        }`}
                      >
                        <SocialIcon platform={item.id} className="w-4 h-4 shrink-0" />
                        <span className="truncate">
                          {t(item.label, item.labelKn)}
                        </span>
                      </a>
                    );
                  })}
                </div>
              </div>
              </div>

              {/* Right Column (lg:col-span-5): Compact Map + Attached Directions CTA */}
              <div className="lg:col-span-5 min-w-0 flex flex-col gap-3">
              <div className="relative w-full h-[240px] sm:h-[300px] rounded-xl overflow-hidden border border-[#C59B27]/50 bg-[#EFE6D4] shadow-xs">
                <iframe
                  title={t(
                    `Google Maps location for ${siteData.trustName}`,
                    `${siteData.trustNameKn} ಗೂಗಲ್ ಮ್ಯಾಪ್ ಸ್ಥಳ`
                  )}
                  src={siteData.contact.googleMapsEmbedUrl}
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  className="absolute inset-0 w-full h-full"
                />
              </div>

              <div className="flex flex-col sm:flex-row lg:flex-col gap-2.5">
                <a
                  href={siteData.contact.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(
                    `Get Directions on Google Maps to ${siteData.trustName}`,
                    `${siteData.trustNameKn} ಗೂಗಲ್ ಮ್ಯಾಪ್ ಮಾರ್ಗಸೂಚಿ ಪಡೆಯಿರಿ`
                  )}
                  className="flex-1 w-full btn-temple-maroon text-xs sm:text-sm px-4 py-2.5 border border-[#F0AE3B]/65 text-center"
                >
                  <Navigation className="w-4 h-4 text-[#F0AE3B] shrink-0" />
                  <span>
                    {t(
                      "Get Directions on Google Maps",
                      "ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ಮಾರ್ಗಸೂಚಿ ಪಡೆಯಿರಿ"
                    )}
                  </span>
                  <ArrowUpRight className="w-4 h-4 text-[#F0AE3B] shrink-0" />
                </a>

                <a
                  href={GOOGLE_REVIEW_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={t(
                    `Review ${siteData.trustName} on Google Maps`,
                    `ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ${siteData.trustNameKn} ವಿಮರ್ಶೆ ಬರೆಯಿರಿ`
                  )}
                  className="flex-1 w-full btn-temple-secondary text-xs sm:text-sm px-4 py-2.5 text-center"
                >
                  <Star className="w-4 h-4 text-[#F0AE3B] fill-[#F0AE3B] shrink-0" />
                  <span>
                    {t(
                      "Review Us on Google Maps",
                      "ಗೂಗಲ್ ಮ್ಯಾಪ್ಸ್‌ನಲ್ಲಿ ವಿಮರ್ಶೆ ಬರೆಯಿರಿ"
                    )}
                  </span>
                  <ArrowUpRight className="w-4 h-4 shrink-0" />
                </a>
              </div>
              </div>
            </div>
          </div>
        </Reveal>
      </div>

      {gmailToastVisible && (
        <div
          role="status"
          aria-live="polite"
          className="fixed bottom-20 md:bottom-6 left-1/2 -translate-x-1/2 z-50 rounded-full bg-[#6A0D01] text-[#FFFDF8] border border-[#F0AE3B] px-4 py-2 text-xs sm:text-sm font-semibold shadow-lg flex items-center gap-2 whitespace-nowrap"
        >
          <Check className="w-4 h-4 text-[#F0AE3B] shrink-0" />
          <span>
            {t(
              "Email copied — opening Gmail...",
              "ಇಮೇಲ್ ನಕಲಿಸಲಾಗಿದೆ — Gmail ತೆರೆಯಲಾಗುತ್ತಿದೆ..."
            )}
          </span>
        </div>
      )}
    </section>
  );
}
