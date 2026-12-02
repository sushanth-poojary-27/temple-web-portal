"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowLeft,
  ChevronLeft,
  ChevronRight,
  Images,
  Sparkles,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { FocusedGalleryData } from "@/types/gallery";
import { useLanguage } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";

interface FocusedGalleryClientProps {
  data: FocusedGalleryData;
  source: "events" | "education-trust" | "default";
}

export default function FocusedGalleryClient({
  data,
  source,
}: FocusedGalleryClientProps) {
  const { t } = useLanguage();
  const { photos, groups } = data;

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

  const returnHref =
    source === "education-trust" ? "/donate/education-trust" : "/#events";
  const returnLabelEn =
    source === "education-trust"
      ? "← Return to Trust Donation Form"
      : "← Back to Festivals & Events";
  const returnLabelKn =
    source === "education-trust"
      ? "← ಟ್ರಸ್ಟ್ ದೇಣಿಗೆ ಫಾರ್ಮ್‌ಗೆ ಹಿಂತಿರುಗಿ"
      : "← ಉತ್ಸವಗಳು ಮತ್ತು ಕಾರ್ಯಕ್ರಮಗಳಿಗೆ ಹಿಂತಿರುಗಿ";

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

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#FAF7F2] text-[#2B1810]">
      <Header />

      {/* Sticky Contextual Return Bar */}
      <div className="sticky top-0 z-30 bg-[#FAF7F2]/95 backdrop-blur-sm border-b border-[#C59B27]/50 py-3 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3">
          <Link
            href={returnHref}
            className="inline-flex items-center justify-center gap-2 min-h-[42px] rounded-full bg-[#7A1C1C] hover:bg-[#5E1414] px-4 sm:px-5 py-2 text-xs sm:text-sm font-bold text-[#FFFDF7] border border-[#C59B27]/80 shadow-xs transition-colors"
          >
            <ArrowLeft className="w-4 h-4 text-[#F4D078] shrink-0" />
            <span>{t(returnLabelEn, returnLabelKn)}</span>
          </Link>

          <Link
            href="/#gallery"
            className="text-xs sm:text-sm font-semibold text-[#7A1C1C] hover:text-[#9A6B16] underline underline-offset-4 transition-colors"
          >
            {t("View All Temple Gallery", "ಸಂಪೂರ್ಣ ಕ್ಷೇತ್ರದ ಚಿತ್ರಸಂಗ್ರಹ ವೀಕ್ಷಿಸಿ")}
          </Link>
        </div>
      </div>

      <main className="flex-1 min-w-0 max-w-full py-6 sm:py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Focused Album Header Card */}
          <div className="rounded-2xl bg-[#FDF8EE] border-2 border-[#C59B27]/60 p-5 sm:p-6 shadow-sm space-y-3">
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <span className="inline-flex max-w-full items-center gap-1.5 rounded-full bg-[#F7F0E2] border border-[#C59B27]/80 px-3.5 py-1 text-xs font-extrabold text-[#7A1C1C] leading-snug">
                <Sparkles className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                <span className="min-w-0 break-words">
                  {t(viewingBadgeEn, viewingBadgeKn)}
                </span>
              </span>

              <span className="inline-flex items-center gap-1.5 rounded-full bg-[#7A1C1C] px-3 py-1 text-xs font-bold text-[#FFFDF7] border border-[#C59B27]/60">
                <Images className="w-3.5 h-3.5 text-[#F4D078]" />
                <span>{t(photoCountLabelEn, photoCountLabelKn)}</span>
              </span>
            </div>

            <div className="space-y-1">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-[#7A1C1C] leading-snug break-words">
                {t(data.title, data.titleKn)}
              </h1>
              <p className="text-sm sm:text-base text-[#4A2511]/90 leading-relaxed break-words">
                {t(data.subtitle, data.subtitleKn)}
              </p>
            </div>
          </div>

          {/* Focused Photo Grid (grouped by year when multiple year folders exist) */}
          {groups.length > 1 ? (
            <div className="space-y-9">
              {groups.map((group) => (
                <section key={group.slug} className="space-y-3.5">
                  <div className="flex items-center justify-between gap-3 border-b border-[#C59B27]/45 pb-2">
                    <h2 className="text-lg sm:text-xl font-extrabold text-[#7A1C1C]">
                      {t(group.title, group.titleKn)}
                    </h2>
                    <span className="rounded-full bg-[#F7F0E2] border border-[#C59B27]/60 px-3 py-0.5 text-xs font-bold text-[#7A1C1C]">
                      {group.photos.length === 1
                        ? t("1 Photo", "1 ಚಿತ್ರ")
                        : t(
                            `${group.photos.length} Photos`,
                            `${group.photos.length} ಚಿತ್ರಗಳು`
                          )}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
                    {group.photos.map((photo) => {
                      const globalIndex = flatIndexById.get(photo.id) ?? 0;
                      return (
                        <button
                          key={photo.id}
                          type="button"
                          onClick={() => openPhotoById(photo.id)}
                          aria-label={t(
                            `Open photo ${globalIndex + 1} of ${photos.length}: ${photo.alt}`,
                            `ಚಿತ್ರ ${globalIndex + 1}/${photos.length} ವೀಕ್ಷಿಸಿ: ${photo.altKn}`
                          )}
                          className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#EFE6D4] border border-[#C59B27]/55 shadow-sm hover:shadow-lg hover:border-[#7A1C1C] hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7A1C1C] cursor-pointer text-left"
                        >
                          <img
                            src={photo.src}
                            alt={t(photo.alt, photo.altKn)}
                            loading="lazy"
                            decoding="async"
                            className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-[#2B1810]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
                          <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FAF7F2]/95 text-[#7A1C1C] border border-[#C59B27]/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm">
                            <ZoomIn className="w-4 h-4" />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3 sm:gap-4 md:gap-5">
              {photos.map((photo, index) => (
                <button
                  key={photo.id}
                  type="button"
                  onClick={() => {
                    setIsZoomed(false);
                    setActiveIndex(index);
                  }}
                  aria-label={t(
                    `Open photo ${index + 1} of ${photos.length}: ${photo.alt}`,
                    `ಚಿತ್ರ ${index + 1}/${photos.length} ವೀಕ್ಷಿಸಿ: ${photo.altKn}`
                  )}
                  className="group relative aspect-[4/3] w-full rounded-2xl overflow-hidden bg-[#EFE6D4] border border-[#C59B27]/55 shadow-sm hover:shadow-lg hover:border-[#7A1C1C] hover:-translate-y-0.5 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-[#7A1C1C] cursor-pointer text-left"
                >
                  <img
                    src={photo.src}
                    alt={t(photo.alt, photo.altKn)}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#2B1810]/55 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-200 pointer-events-none" />
                  <span className="absolute bottom-2.5 right-2.5 w-8 h-8 rounded-full bg-[#FAF7F2]/95 text-[#7A1C1C] border border-[#C59B27]/70 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity duration-200 shadow-sm">
                    <ZoomIn className="w-4 h-4" />
                  </span>
                </button>
              ))}
            </div>
          )}

          {/* Bottom Return Action Card */}
          <div className="rounded-2xl bg-[#FDF8EE] border border-[#C59B27]/55 p-4 sm:p-6 shadow-sm flex flex-col sm:flex-row items-center justify-between gap-3">
            <Link
              href={returnHref}
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 min-h-[46px] rounded-full bg-[#7A1C1C] hover:bg-[#5E1414] px-6 py-2.5 text-sm font-bold text-[#FFFDF7] border border-[#C59B27]/75 shadow-sm transition-colors"
            >
              <ArrowLeft className="w-4 h-4 text-[#F4D078] shrink-0" />
              <span>{t(returnLabelEn, returnLabelKn)}</span>
            </Link>

            <Link
              href="/#gallery"
              className="text-xs sm:text-sm font-semibold text-[#7A1C1C] hover:text-[#9A6B16] underline underline-offset-4 transition-colors"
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
          className="fixed inset-0 z-50 flex flex-col justify-between bg-[#1A0808]/95 backdrop-blur-md p-3 sm:p-6"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-6xl w-full mx-auto flex items-center justify-between gap-2 text-[#FAF7F2]"
          >
            <div className="flex flex-wrap items-center gap-2 min-w-0">
              <span className="inline-flex items-center rounded-full bg-[#7A1C1C] border border-[#C59B27]/70 px-3 py-1 text-xs sm:text-sm font-bold text-[#FFFDF7] truncate">
                {t(
                  `${data.title} — ${activePhoto.albumTitle}`,
                  `${data.titleKn} — ${activePhoto.albumTitleKn}`
                )}
              </span>
              <span className="inline-flex items-center rounded-full bg-white/10 border border-[#C59B27]/40 px-3 py-1 text-xs sm:text-sm font-bold text-[#F4D078] tabular-nums">
                {activeIndex + 1} / {photos.length}
              </span>
            </div>

            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={toggleZoom}
                aria-label={
                  isZoomed
                    ? t("Reset zoom", "ಜೂಮ್ ಮರುಹೊಂದಿಸಿ")
                    : t("Zoom in photo", "ಚಿತ್ರ ದೊಡ್ಡದಾಗಿಸಿ")
                }
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#7A1C1C] text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] transition-colors cursor-pointer"
              >
                {isZoomed ? (
                  <ZoomOut className="w-5 h-5" />
                ) : (
                  <ZoomIn className="w-5 h-5" />
                )}
              </button>

              <button
                type="button"
                onClick={closeLightbox}
                aria-label={t("Close lightbox (Esc)", "ಮುಚ್ಚಿ (Esc)")}
                className="inline-flex items-center justify-center min-w-[44px] min-h-[44px] rounded-full bg-[#7A1C1C] text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            onTouchStart={handleStageTouchStart}
            onTouchEnd={handleStageTouchEnd}
            className="relative flex-1 min-h-0 max-w-6xl w-full mx-auto flex items-center justify-center my-2 sm:my-4"
          >
            {photos.length > 1 && (
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  showPrevious();
                }}
                aria-label={t("Previous photo", "ಹಿಂದಿನ ಚಿತ್ರ")}
                className="absolute left-1 sm:left-3 z-20 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#7A1C1C]/90 text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] shadow-lg transition-colors cursor-pointer"
              >
                <ChevronLeft className="w-6 h-6" />
              </button>
            )}

            <div
              onClick={(e) => e.stopPropagation()}
              onDoubleClick={toggleZoom}
              className={`w-[92vw] h-[72vh] md:w-[85vw] md:h-[80vh] flex items-center justify-center ${
                isZoomed ? "overflow-auto" : "overflow-hidden"
              }`}
            >
              <img
                src={activePhoto.src}
                alt={t(activePhoto.alt, activePhoto.altKn)}
                className={`w-full h-full object-contain select-none transition-transform duration-200 ${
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
                className="absolute right-1 sm:right-3 z-20 inline-flex items-center justify-center w-11 h-11 sm:w-12 sm:h-12 rounded-full bg-[#7A1C1C]/90 text-[#FFFDF7] border border-[#C59B27]/70 hover:bg-[#962626] shadow-lg transition-colors cursor-pointer"
              >
                <ChevronRight className="w-6 h-6" />
              </button>
            )}
          </div>

          <div
            onClick={(e) => e.stopPropagation()}
            className="max-w-6xl w-full mx-auto flex flex-wrap items-center justify-between gap-2 text-xs text-[#F4D078]/90 border-t border-[#C59B27]/30 pt-2.5"
          >
            <p className="truncate font-medium text-[#FAF7F2]">
              {t(activePhoto.alt, activePhoto.altKn)}
            </p>
            <p className="hidden sm:block">
              {t(
                "Double-click to zoom • ← / → arrows • Esc to close",
                "ಜೂಮ್ ಮಾಡಲು ಡಬಲ್-ಕ್ಲಿಕ್ ಮಾಡಿ • ← / → ಕೀಗಳು • Esc ಮುಚ್ಚಲು"
              )}
            </p>
            <p className="sm:hidden">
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
