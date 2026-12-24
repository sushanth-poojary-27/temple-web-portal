"use client";

import type { GalleryCategorySummary } from "@/types/gallery";
import { siteData } from "@/data/siteData";
import { useLanguage } from "@/context/LanguageContext";
import GalleryCategoryCards from "@/components/GalleryCategoryCards";
import SectionDividerBanner from "@/components/SectionDividerBanner";

interface GallerySectionProps {
  categories: GalleryCategorySummary[];
}

export default function GallerySection({ categories }: GallerySectionProps) {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("Temple Photo Gallery", "ಶ್ರೀ ಕ್ಷೇತ್ರದ ಛಾಯಾಚಿತ್ರ ಸಂಗ್ರಹ")}
      className="bg-[#F5EED1] border-y border-[#E5D3A3] text-[#1C1C1C]"
    >
      <SectionDividerBanner
        id="gallery"
        eyebrowEn="Sacred Moments"
        eyebrowKn="ಪವಿತ್ರ ಕ್ಷಣಗಳು"
        titleEn="Temple Photo Gallery"
        titleKn="ಶ್ರೀ ಕ್ಷೇತ್ರದ ಛಾಯಾಚಿತ್ರ ಸಂಗ್ರಹ"
        subtitleEn={`Explore Varshik Pooja, Navaratri, and sacred temple moments at ${siteData.shortName}.`}
        subtitleKn={`${siteData.shortNameKn} ಕ್ಷೇತ್ರದ ವಾರ್ಷಿಕ ಪೂಜೆ, ನವರಾತ್ರಿ ಹಾಗೂ ಪವಿತ್ರ ಕ್ಷಣಗಳ ಚಿತ್ರ ಸಂಗ್ರಹ.`}
      />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 md:py-16 [@media(max-height:500px)]:py-6">
        {/* Screen 1: 3 Prominent Category Cards */}
        <GalleryCategoryCards categories={categories} />
      </div>
    </section>
  );
}
