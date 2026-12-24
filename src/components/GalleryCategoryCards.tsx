"use client";

import Link from "next/link";
import { ArrowRight, Images } from "lucide-react";
import type { GalleryCategorySummary } from "@/types/gallery";
import { useLanguage } from "@/context/LanguageContext";
import Reveal from "@/components/Reveal";

interface GalleryCategoryCardsProps {
  categories: GalleryCategorySummary[];
}

export default function GalleryCategoryCards({
  categories,
}: GalleryCategoryCardsProps) {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 [@media(max-height:500px)_and_(min-width:560px)]:grid-cols-3 gap-6 lg:gap-8 [@media(max-height:500px)]:gap-5 items-stretch">
      {categories.map((category, index) => (
        <Reveal key={category.slug} variant="card-open" delay={index * 0.1} className="h-full">
          <Link
            href={`/gallery/${category.slug}`}
            className="group min-w-0 flex flex-col h-full temple-card-interactive overflow-hidden focus:outline-none focus:ring-2 focus:ring-[#6A0D01]"
          >
            {/* Custom Collage Cover Artwork (4:3 Banner) */}
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-t-[15px] bg-[#4A0E0E] border-b border-[#E5D3A3]">
              {category.coverImage ? (
                <img
                  src={category.coverImage}
                  alt={t(category.title, category.titleKn)}
                  loading="lazy"
                  decoding="async"
                  className="w-full h-full object-contain [@media(max-height:500px)]:object-cover [@media(max-height:500px)]:object-top transition-transform duration-700 ease-out group-hover:scale-110 group-hover:translate-x-1"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-[#FFFDF8]/40">
                  <Images className="w-12 h-12" />
                </div>
              )}
            </div>

            {/* Card Content + Unified Maroon CTA Button */}
            <div className="flex-1 flex flex-col p-6 sm:p-7 gap-4 [@media(max-height:500px)]:p-3 [@media(max-height:500px)]:gap-2">
              <div className="space-y-2 [@media(max-height:500px)]:space-y-1.5">
                <span className="inline-block text-xs [@media(max-height:500px)]:text-[11px] font-bold uppercase tracking-wider text-[#9A7214] leading-snug break-words">
                  {t(category.subtitle, category.subtitleKn)}
                </span>
                <h3 className="text-2xl sm:text-[26px] [@media(max-height:500px)]:text-base font-extrabold text-[#6A0D01] leading-snug group-hover:text-[#520a01] transition-colors break-words">
                  {t(category.title, category.titleKn)}
                </h3>
                <p className="text-sm sm:text-base [@media(max-height:500px)]:text-xs [@media(max-height:500px)]:line-clamp-2 text-[#4A2511]/90 leading-relaxed break-words">
                  {t(category.description, category.descriptionKn)}
                </p>
              </div>

              <div className="mt-auto pt-2 [@media(max-height:500px)]:pt-1">
                <span className="btn-temple-maroon w-full text-sm sm:text-base border border-[#F0AE3B]/60 [@media(max-height:500px)]:text-xs [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:min-h-[36px] [@media(max-height:500px)]:py-1.5">
                  <span>{t("Click to View", "ವೀಕ್ಷಿಸಲು ಕ್ಲಿಕ್ ಮಾಡಿ")}</span>
                  <ArrowRight className="w-4 h-4 shrink-0 group-hover:translate-x-1 transition-transform" />
                </span>
              </div>
            </div>
          </Link>
        </Reveal>
      ))}
    </div>
  );
}
