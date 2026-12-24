"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Images,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { FocusedGalleryData } from "@/types/gallery";
import { useLanguage } from "@/context/LanguageContext";
import { getSafeReturnTarget } from "@/lib/returnContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

interface FocusedGalleryClientProps {
  data: FocusedGalleryData;
  source: "events" | "education-trust" | "default";
  fromPath?: string | null;
}

export default function FocusedGalleryClient({
  data,
  source,
  fromPath,
}: FocusedGalleryClientProps) {
  const { t } = useLanguage();
  const { photos, groups } = data;

  const [selectedGroupSlug, setSelectedGroupSlug] = useState<string>("all");
  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(
    null
  );
  const lastTapTimeRef = useRef<number>(0);

  // Build map from photo.id -> flat index into data.photos for O(1) lookup
  const flatIndexById = useMemo(() => {
    const map = new Map<string, number>();
    photos.forEach((photo, index) => {
      map.set(photo.id, index);
    });
    return map;
  }, [photos]);

  const activePhoto =
    activeIndex !== null && photos[activeIndex] ? photos[activeIndex] : null;

  const photoCountLabelEn =
    photos.length === 1 ? "1 Photo" : `${photos.length} Photos`;
  const photoCountLabelKn = `${photos.length} ಚಿತ್ರಗಳು`;

  const defaultReturnHref =
    source === "education-trust" ? "/donate/education-trust" : "/#events";
  const defaultReturnLabelEn =
    source === "education-trust"
      ? "Back to Education Trust"
      : "Back to Festivals & Events";
  const defaultReturnLabelKn =
    source === "education-trust"
      ? "ಶಿಕ್ಷಣ ಟ್ರಸ್ಟ್‌ಗೆ ಹಿಂತಿರುಗಿ"
      : "ಉತ್ಸವಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳಿಗೆ ಹಿಂತಿರುಗಿ";

  const returnTarget = getSafeReturnTarget(
    fromPath,
    defaultReturnHref,
    defaultReturnLabelEn,
    defaultReturnLabelKn,
    "/gallery"
  );

  const viewingBadgeEn =
    source === "education-trust"
      ? "Viewing: Scholarship & Trust Impact Gallery"
      : `Viewing: ${data.title} — Previous Year Glimpses`;
  const viewingBadgeKn =
    source === "education-trust"
      ? "ವೀಕ್ಷಿಸಲಾಗುತ್ತಿದೆ: ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಟ್ರಸ್ಟ್ ಸೇವಾ ಚಿತ್ರಗಳು"
      : `ವೀಕ್ಷಿಸಲಾಗುತ್ತಿದೆ: ${data.titleKn} — ಹಿಂದಿನ ವರ್ಷದ ದೃಶ್ಯಗಳು`;

  const closeLightbox = useCallback(() => {
    setIsZoomed(false);
    setActiveIndex(null);
  }, []);

  const showPrevious = useCallback(() => {
    setIsZoomed(false);
    setActiveIndex((prev) => {
      if (prev === null || photos.length === 0) return prev;
      return (prev - 1 + photos.length) % photos.length;
    });
  }, [photos.length]);

  const showNext = useCallback(() => {
    setIsZoomed(false);
    setActiveIndex((prev) => {
      if (prev === null || photos.length === 0) return prev;
      return (prev + 1) % photos.length;
    });
  }, [photos.length]);

  const toggleZoom = useCallback(() => {
    setIsZoomed((prev) => !prev);
  }, []);

  // Lock body scroll & wire Escape / ArrowLeft / ArrowRight keys while lightbox is open
  useEffect(() => {
    if (activeIndex === null) return;

    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        closeLightbox();
      } else if (event.key === "ArrowLeft") {
        showPrevious();
      } else if (event.key === "ArrowRight") {
        showNext();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKeyDown);
    };
  }, [activeIndex, closeLightbox, showNext, showPrevious]);

  const handleStageTouchStart = (event: React.TouchEvent<HTMLDivElement>) => {
    if (event.touches.length !== 1) return;
    const touch = event.touches[0];
    touchStartRef.current = {
      x: touch.clientX,
      y: touch.clientY,
      time: Date.now(),
    };
  };

  const handleStageTouchEnd = (event: React.TouchEvent<HTMLDivElement>) => {
    const start = touchStartRef.current;
    touchStartRef.current = null;
    if (!start || event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const dx = touch.clientX - start.x;
    const dy = touch.clientY - start.y;
    const absX = Math.abs(dx);
    const absY = Math.abs(dy);

    if (absX < 15 && absY < 15) {
      const now = Date.now();
      if (now - lastTapTimeRef.current < 300) {
        lastTapTimeRef.current = 0;
        toggleZoom();
      } else {
        lastTapTimeRef.current = now;
      }
      return;
    }

    if (!isZoomed && absX >= 45 && absX > absY * 1.2) {
      if (dx < 0) {
        showNext();
      } else {
        showPrevious();
      }
    }
  };

  const openPhotoById = (photoId: string) => {
    const index = flatIndexById.get(photoId) ?? 0;
    setIsZoomed(false);
    setActiveIndex(index);
  };

  const visibleGroups =
    groups.length > 1 && selectedGroupSlug !== "all"
      ? groups.filter((group) => group.slug === selectedGroupSlug)
      : groups;

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F5EED1] text-[#1C1C1C]">
      <Header />

      <PageHeader
        eyebrowEn={viewingBadgeEn}
        eyebrowKn={viewingBadgeKn}
        titleEn={data.title}
        titleKn={data.titleKn}
        subtitleEn={data.subtitle}
        subtitleKn={data.subtitleKn}
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-white border border-[#F0AE3B]/70">
            <Images className="w-3.5 h-3.5 text-[#F0AE3B]" />
            <span>{t(photoCountLabelEn, photoCountLabelKn)}</span>
          </span>
        }
      />

      {/* Sticky Contextual Return Bar */}
      <div className="sticky top-0 z-30 bg-[#F5EED1]/95 backdrop-blur-sm border-b border-[#E5D3A3] py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link
            href={returnTarget.href}
            className="btn-temple-secondary rounded-full min-h-[42px] px-4 sm:px-5 py-2 text-xs sm:text-sm"
          >
            <ArrowLeft className="w-4 h-4 shrink-0" />
            <span>{t(returnTarget.labelEn, returnTarget.labelKn)}</span>
          </Link>

          <Link
            href="/#gallery"
            className="text-xs sm:text-sm font-semibold text-[#6A0D01] hover:text-[#1C1C1C] underline underline-offset-4 transition-colors"
          >
            {t("View All Temple Gallery", "ಸಂಪೂರ್ಣ ಕ್ಷೇತ್ರದ ಚಿತ್ರಸಂಗ್ರಹ ವೀಕ್ಷಿಸಿ")}
          </Link>
        </div>
      </div>

      <main className="flex-1 min-w-0 max-w-full py-6 sm:py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Year Filter Pills when single festival spans multiple years */}
          {groups.length > 1 && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setSelectedGroupSlug("all")}
                className={`btn-temple-pill ${
                  selectedGroupSlug === "all"
                    ? "bg-[#6A0D01] text-white border border-[#6A0D01] shadow-xs"
                    : "bg-[#FFFDF8] text-[#6A0D01] border border-[#E5D3A3] hover:border-[#6A0D01]"
                }`}
              >
                {t("All Years", "ಎಲ್ಲಾ ವರ್ಷಗಳು")}
              </button>
              {groups.map((group) => {
                const isActive = selectedGroupSlug === group.slug;
                return (
                  <button
                    key={group.slug}
                    type="button"
                    onClick={() => setSelectedGroupSlug(group.slug)}
                    className={`btn-temple-pill ${
                      isActive
                        ? "bg-[#6A0D01] text-white border border-[#6A0D01] shadow-xs"
                        : "bg-[#FFFDF8] text-[#6A0D01] border border-[#E5D3A3] hover:border-[#6A0D01]"
                    }`}
                  >
                    {t(group.title, group.titleKn)}
                  </button>
                );
              })}
            </div>
          )}

          {/* Focused Photo Grid (grouped by year when multiple year folders exist) */}
          {groups.length > 1 ? (
            <div className="space-y-9">
              {visibleGroups.map((group) => (
                <section key={group.slug} className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3 border-b border-[#E5D3A3] pb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#6A0D01]">
                      {t(group.title, group.titleKn)}
                    </h2>
                    <span className="rounded-full bg-[#FFFDF8] border border-[#E5D3A3] px-3 py-0.5 text-xs font-bold text-[#6A0D01]">
                      {group.photos.length === 1
                        ? t("1 Photo", "1 ಚಿತ್ರ")
                        : t(
                            `${group.photos.length} Photos`,
                            `${group.photos.length} ಚಿತ್ರಗಳು`
                          )}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                    {group.photos.map((photo, idx) => {
                      const globalIndex = flatIndexById.get(photo.id) ?? 0;
                      return (
                        <Reveal key={photo.id} variant="card-open" delay={(idx % 4) * 0.06}>
                          <div className="flex flex-col gap-1.5">
                            <button
                              type="button"
                              onClick={() => openPhotoById(photo.id)}
                              aria-label={t(
                                `Open photo ${globalIndex + 1} of ${photos.length}: ${photo.alt}`,
                                `ಚಿತ್ರ ${globalIndex + 1}/${photos.length} ವೀಕ್ಷಿಸಿ: ${photo.altKn}`
                              )}
                              className="group relative aspect-[4/3] w-full temple-card-interactive overflow-hidden bg-[#EFE6D4] focus:outline-none focus:ring-2 focus:ring-[#6A0D01] cursor-pointer text-left"
                            >
                              <img
                                src={photo.src}
                                alt={t(photo.alt, photo.altKn)}
                                loading="lazy"
                                decoding="async"
                                className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110 group-hover:translate-x-1"
                              />
                              <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
                              <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFDF8]/95 text-[#6A0D01] border border-[#E5D3A3] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm">
                                <ZoomIn className="w-4 h-4" />
                              </span>
                            </button>

                            {photo.externalUrl && (
                              <a
                                href={photo.externalUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-start gap-1.5 px-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-4 transition-colors leading-snug"
                              >
                                <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1D4ED8]" />
                                <span>
                                  {t(
                                    photo.externalLabel ||
                                      "Featured in Daijiworld News — Coverage of Our 19th Annual Pratishta Vardhantyotsava Pooja & Vidyanidhi Student Scholarship Drive • Verify Full Report on Daijiworld ↗",
                                    photo.externalLabelKn ||
                                      "ದೈಜಿವರ್ಲ್ಡ್ ಸುದ್ದಿಯಲ್ಲಿ ಪ್ರಕಟ — 19ನೇ ವಾರ್ಷಿಕ ಪ್ರತಿಷ್ಠಾ ವರ್ಧಂತ್ಯೋತ್ಸವ ಪೂಜೆ ಮತ್ತು ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಕಾರ್ಯಕ್ರಮದ ವರದಿ • ದೈಜಿವರ್ಲ್ಡ್‌ನಲ್ಲಿ ಪೂರ್ಣ ವರದಿ ನೋಡಿ ↗"
                                  )}
                                </span>
                              </a>
                            )}
                          </div>
                        </Reveal>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {photos.map((photo, index) => (
                <Reveal key={photo.id} variant="card-open" delay={(index % 4) * 0.06}>
                  <div className="flex flex-col gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        setIsZoomed(false);
                        setActiveIndex(index);
                      }}
                      aria-label={t(
                        `Open photo ${index + 1} of ${photos.length}: ${photo.alt}`,
                        `ಚಿತ್ರ ${index + 1}/${photos.length} ವೀಕ್ಷಿಸಿ: ${photo.altKn}`
                      )}
                      className="group relative aspect-[4/3] w-full temple-card-interactive overflow-hidden bg-[#EFE6D4] focus:outline-none focus:ring-2 focus:ring-[#6A0D01] cursor-pointer text-left"
                    >
                      <img
                        src={photo.src}
                        alt={t(photo.alt, photo.altKn)}
                        loading="lazy"
                        decoding="async"
                        className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110 group-hover:translate-x-1"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#1C1C1C]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
                      <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FFFDF8]/95 text-[#6A0D01] border border-[#E5D3A3] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm">
                        <ZoomIn className="w-4 h-4" />
                      </span>
                    </button>

                    {photo.externalUrl && (
                      <a
                        href={photo.externalUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-start gap-1.5 px-1 text-xs font-semibold text-[#1D4ED8] hover:text-[#1E40AF] underline underline-offset-4 transition-colors leading-snug"
                      >
                        <ExternalLink className="w-3.5 h-3.5 shrink-0 mt-0.5 text-[#1D4ED8]" />
                        <span>
                          {t(
                            photo.externalLabel ||
                              "Featured in Daijiworld News — Coverage of Our 19th Annual Pratishta Vardhantyotsava Pooja & Vidyanidhi Student Scholarship Drive • Verify Full Report on Daijiworld ↗",
                            photo.externalLabelKn ||
                              "ದೈಜಿವರ್ಲ್ಡ್ ಸುದ್ದಿಯಲ್ಲಿ ಪ್ರಕಟ — 19ನೇ ವಾರ್ಷಿಕ ಪ್ರತಿಷ್ಠಾ ವರ್ಧಂತ್ಯೋತ್ಸವ ಪೂಜೆ ಮತ್ತು ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಕಾರ್ಯಕ್ರಮದ ವರದಿ • ದೈಜಿವರ್ಲ್ಡ್‌ನಲ್ಲಿ ಪೂರ್ಣ ವರದಿ ನೋಡಿ ↗"
                          )}
                        </span>
                      </a>
                    )}
                  </div>
                </Reveal>
              ))}
            </div>
          )}

          {/* Bottom Return Action Card */}
          <div className="temple-card p-4 sm:p-6 flex flex-col sm:flex-row items-center justify-between gap-3">
            <Link
              href={returnTarget.href}
              className="btn-temple-secondary rounded-full w-full sm:w-auto px-6 py-2.5 text-sm"
            >
              <ArrowLeft className="w-4 h-4 shrink-0" />
              <span>{t(returnTarget.labelEn, returnTarget.labelKn)}</span>
            </Link>

            <Link
              href="/#gallery"
              className="text-xs sm:text-sm font-semibold text-[#6A0D01] hover:text-[#1C1C1C] underline underline-offset-4 transition-colors"
            >
              {t("View All Temple Gallery", "ಸಂಪೂರ್ಣ ಕ್ಷೇತ್ರದ ಚಿತ್ರಸಂಗ್ರಹ ವೀಕ್ಷಿಸಿ")}
            </Link>
          </div>
        </div>
      </main>

      {/* Full-Screen Lightbox Viewer */}
      {activePhoto && activeIndex !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={t(activePhoto.alt, activePhoto.altKn)}
          onClick={closeLightbox}
          className="fixed inset-0 z-50 flex flex-col h-[100dvh] overflow-hidden bg-[#1A0808]/95 backdrop-blur-md p-2 sm:p-4"
        >
          {/* Top Bar (shrink-0) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 max-w-6xl w-full mx-auto flex items-center justify-between gap-2 pb-1.5 sm:pb-2 text-[#FAF7F2]"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center rounded-full bg-[#7A1C1C] border border-[#C59B27]/70 px-3 py-1 text-xs sm:text-sm font-bold text-[#FFFDF7] truncate">
                {t(
                  `${data.title} — ${activePhoto.albumTitle}`,
                  `${data.titleKn} — ${activePhoto.albumTitleKn}`
                )}
              </span>
              <span className="inline-flex items-center shrink-0 rounded-full bg-white/10 border border-[#C59B27]/40 px-2.5 sm:px-3 py-1 text-xs sm:text-sm font-bold text-[#F4D078] tabular-nums">
                {activeIndex + 1} / {photos.length}
              </span>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleZoom}
                aria-label={
                  isZoomed
                    ? t("Reset zoom", "ಜೂಮ್ ಮರುಹೊಂದಿಸಿ")
                    : t("Zoom in photo", "ಚಿತ್ರ ದೊಡ್ಡದಾಗಿಸಿ")
                }
                className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] sm:min-w-[44px] sm:min-h-[44px] rounded-full bg-[#7A1C1C] text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] transition-colors cursor-pointer"
              >
                {isZoomed ? (
                  <ZoomOut className="w-4 h-4 sm:w-5 sm:h-5" />
                ) : (
                  <ZoomIn className="w-4 h-4 sm:w-5 sm:h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label={t("Close lightbox (Esc)", "ಮುಚ್ಚಿ (Esc)")}
                className="inline-flex items-center justify-center min-w-[38px] min-h-[38px] sm:min-w-[44px] sm:min-h-[44px] rounded-full bg-[#7A1C1C] text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] transition-colors cursor-pointer"
              >
                <X className="w-4 h-4 sm:w-5 sm:h-5" />
              </button>
            </div>
          </div>

          {/* Center Image Stage (flex-1 min-h-0) */}
          <div
            onTouchStart={handleStageTouchStart}
            onTouchEnd={handleStageTouchEnd}
            className="flex-1 min-h-0 max-w-6xl w-full mx-auto flex items-center justify-center relative overflow-hidden px-12 sm:px-16"
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrevious();
                }}
                aria-label={t("Previous photo", "ಹಿಂದಿನ ಚಿತ್ರ")}
                className="absolute left-1 sm:left-2 z-20 inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#7A1C1C]/90 text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] shadow-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={toggleZoom}
              className={`w-full h-full flex items-center justify-center ${
                isZoomed ? "overflow-auto" : "overflow-hidden"
              }`}
            >
              <img
                src={activePhoto.src}
                alt={t(activePhoto.alt, activePhoto.altKn)}
                className={`max-h-full max-w-full w-auto h-auto object-contain select-none transition-transform duration-200 ${
                  isZoomed
                    ? "scale-150 md:scale-[1.85] cursor-zoom-out"
                    : "scale-100 cursor-zoom-in"
                }`}
              />
            </div>

            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showNext();
                }}
                aria-label={t("Next photo", "ಮುಂದಿನ ಚಿತ್ರ")}
                className="absolute right-1 sm:right-2 z-20 inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#7A1C1C]/90 text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] shadow-lg transition-colors cursor-pointer"
              >
                <ChevronRight className="w-5 h-5 sm:w-6 sm:h-6" />
              </button>
            )}
          </div>

          {/* Bottom Caption Bar (shrink-0) */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 max-w-6xl w-full mx-auto flex flex-col sm:flex-row sm:items-center sm:justify-between gap-1.5 sm:gap-3 text-xs text-[#F4D078]/90 border-t border-[#C59B27]/30 pt-2"
          >
            <div className="flex flex-col sm:flex-row sm:items-center gap-1.5 sm:gap-2.5 min-w-0 max-w-full">
              <p className="truncate font-medium text-[#FAF7F2] min-w-0">
                {t(activePhoto.alt, activePhoto.altKn)}
              </p>
              {activePhoto.externalUrl && (
                <a
                  href={activePhoto.externalUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 max-w-full min-w-0 rounded-full bg-[#0F172A]/85 border border-sky-400/80 px-2.5 py-1 text-[11px] sm:text-xs font-bold text-sky-300 hover:bg-sky-950 hover:text-sky-200 underline underline-offset-2 transition-colors"
                >
                  <ExternalLink className="w-3.5 h-3.5 shrink-0 text-sky-300" />
                  <span className="truncate">
                    {t(
                      activePhoto.externalLabel ||
                        "Featured in Daijiworld News — Coverage of Our 19th Annual Pratishta Vardhantyotsava Pooja & Vidyanidhi Student Scholarship Drive • Verify Full Report on Daijiworld ↗",
                      activePhoto.externalLabelKn ||
                        "ದೈಜಿವರ್ಲ್ಡ್ ಸುದ್ದಿಯಲ್ಲಿ ಪ್ರಕಟ — 19ನೇ ವಾರ್ಷಿಕ ಪ್ರತಿಷ್ಠಾ ವರ್ಧಂತ್ಯೋತ್ಸವ ಪೂಜೆ ಮತ್ತು ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಕಾರ್ಯಕ್ರಮದ ವರದಿ • ದೈಜಿವರ್ಲ್ಡ್‌ನಲ್ಲಿ ಪೂರ್ಣ ವರದಿ ನೋಡಿ ↗"
                    )}
                  </span>
                </a>
              )}
            </div>
            <p className="hidden [@media(hover:hover)_and_(pointer:fine)_and_(min-height:501px)]:block shrink-0 [@media(max-height:500px)]:hidden">
              {t(
                "Double-click to zoom • ← / → arrows • Esc to close",
                "ಜೂಮ್ ಮಾಡಲು ಡಬಲ್-ಕ್ಲಿಕ್ ಮಾಡಿ • ← / → ಕೀಗಳು • Esc ಮುಚ್ಚಲು"
              )}
            </p>
            <p className="hidden [@media(hover:none)_and_(min-height:501px)]:block shrink-0 [@media(max-height:500px)]:hidden">
              {t(
                "Swipe left/right • Double-tap to zoom",
                "ಬದಲಿಸಲು ಸ್ವೈಪ್ ಮಾಡಿ • ಜೂಮ್ ಮಾಡಲು ಡಬಲ್-ಟ್ಯಾಪ್ ಮಾಡಿ"
              )}
            </p>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
