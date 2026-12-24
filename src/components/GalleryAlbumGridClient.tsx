"use client";

import { Suspense, useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Home,
  Images,
  X,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { GalleryAlbumPageData } from "@/types/gallery";
import { useLanguage } from "@/context/LanguageContext";
import { appendFromParam, normalizeSafeFromPath } from "@/lib/returnContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

function AlbumRecommendationsBar({
  nextAlbumRecommendation,
  nextCategoryRecommendation,
  safeFrom,
}: {
  nextAlbumRecommendation: GalleryAlbumPageData["nextAlbumRecommendation"];
  nextCategoryRecommendation: GalleryAlbumPageData["nextCategoryRecommendation"];
  safeFrom?: string | null;
}) {
  const { t } = useLanguage();

  return (
    <div className="temple-card p-4 sm:p-6 flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
      {nextAlbumRecommendation && (
        <Link
          href={appendFromParam(nextAlbumRecommendation.href, safeFrom)}
          replace
          className="btn-temple-secondary rounded-full px-5 py-2.5 text-sm"
        >
          <span>
            {t(nextAlbumRecommendation.label, nextAlbumRecommendation.labelKn)}
          </span>
          <ArrowRight className="w-4 h-4 shrink-0" />
        </Link>
      )}

      <Link
        href={appendFromParam(nextCategoryRecommendation.href, safeFrom)}
        replace
        className="btn-temple-maroon rounded-full px-5 py-2.5 text-sm border border-[#F0AE3B]/65 sm:ml-auto"
      >
        <span>
          {t(
            nextCategoryRecommendation.label,
            nextCategoryRecommendation.labelKn
          )}
        </span>
        <ArrowRight className="w-4 h-4 shrink-0" />
      </Link>
    </div>
  );
}

function AlbumRecommendationsBarWithContext({
  nextAlbumRecommendation,
  nextCategoryRecommendation,
}: {
  nextAlbumRecommendation: GalleryAlbumPageData["nextAlbumRecommendation"];
  nextCategoryRecommendation: GalleryAlbumPageData["nextCategoryRecommendation"];
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const safeFrom = normalizeSafeFromPath(searchParams.get("from"), pathname);

  return (
    <AlbumRecommendationsBar
      nextAlbumRecommendation={nextAlbumRecommendation}
      nextCategoryRecommendation={nextCategoryRecommendation}
      safeFrom={safeFrom}
    />
  );
}

interface GalleryAlbumGridClientProps {
  data: GalleryAlbumPageData;
}

export default function GalleryAlbumGridClient({
  data,
}: GalleryAlbumGridClientProps) {
  const {
    category,
    album,
    photos,
    nextAlbumRecommendation,
    nextCategoryRecommendation,
  } = data;
  const { t } = useLanguage();

  const [activeIndex, setActiveIndex] = useState<number | null>(null);
  const [isZoomed, setIsZoomed] = useState(false);

  const touchStartRef = useRef<{ x: number; y: number; time: number } | null>(
    null
  );
  const lastTapTimeRef = useRef<number>(0);

  const activePhoto =
    activeIndex !== null && photos[activeIndex] ? photos[activeIndex] : null;

  const photoCountLabelEn =
    photos.length === 1 ? "1 Photo" : `${photos.length} Photos`;
  const photoCountLabelKn = `${photos.length} ಚಿತ್ರಗಳು`;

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

    // Double-tap zoom toggle (only when minimal finger movement)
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

    // Horizontal swipe navigation when unzoomed
    if (!isZoomed && absX >= 45 && absX > absY * 1.2) {
      if (dx < 0) {
        showNext();
      } else {
        showPrevious();
      }
    }
  };

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F5EED1] text-[#1C1C1C]">
      <Header />

      <PageHeader
        backHref={`/gallery/${category.slug}`}
        backLabelEn={category.title}
        backLabelKn={category.titleKn}
        eyebrowEn={category.subtitle}
        eyebrowKn={category.subtitleKn}
        titleEn={`${category.title} — ${album.title}`}
        titleKn={`${category.titleKn} — ${album.titleKn}`}
        badge={
          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3.5 py-1 text-xs font-bold text-white border border-[#F0AE3B]/70">
            <Images className="w-3.5 h-3.5 text-[#F0AE3B]" />
            <span>{t(photoCountLabelEn, photoCountLabelKn)}</span>
          </span>
        }
        actions={
          <Link
            href="/"
            className="btn-temple-pill bg-white/10 hover:bg-[#F0AE3B] text-white hover:text-[#1C1C1C] border border-[#F0AE3B]/75 shadow-xs"
          >
            <Home className="w-3.5 h-3.5 shrink-0" />
            <span>{t("Home", "ಮುಖಪುಟ")}</span>
          </Link>
        }
      />

      <main className="flex-1 min-w-0 max-w-full py-6 sm:py-10 md:py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Responsive Photo Grid: 2 cols mobile, 3-4 cols desktop */}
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

          {/* Bottom Recommendation Buttons (replace history to prevent back-button loops) */}
          <Suspense
            fallback={
              <AlbumRecommendationsBar
                nextAlbumRecommendation={nextAlbumRecommendation}
                nextCategoryRecommendation={nextCategoryRecommendation}
                safeFrom={null}
              />
            }
          >
            <AlbumRecommendationsBarWithContext
              nextAlbumRecommendation={nextAlbumRecommendation}
              nextCategoryRecommendation={nextCategoryRecommendation}
            />
          </Suspense>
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
          {/* Top Bar (shrink-0): Title + Counter + Zoom Toggle + Close */}
          <div
            onClick={(e) => e.stopPropagation()}
            className="shrink-0 max-w-6xl w-full mx-auto flex items-center justify-between gap-2 pb-1.5 sm:pb-2 text-[#FAF7F2]"
          >
            <div className="flex items-center gap-2 min-w-0">
              <span className="inline-flex items-center rounded-full bg-[#7A1C1C] border border-[#C59B27]/70 px-3 py-1 text-xs sm:text-sm font-bold text-[#FFFDF7] truncate">
                {t(
                  `${category.title} — ${album.title}`,
                  `${category.titleKn} — ${album.titleKn}`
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

          {/* Center Image Stage (flex-1 min-h-0): Prev/Next Arrows + Contained Image */}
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

          {/* Bottom Caption Bar (shrink-0): Truncated Caption + News Link Pill + Hints */}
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
