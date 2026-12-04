"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowRight, Images } from "lucide-react";
import type { GalleryCategoryDetail } from "@/types/gallery";
import { useLanguage } from "@/context/LanguageContext";
import { appendFromParam, normalizeSafeFromPath } from "@/lib/returnContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

interface GalleryCategoryClientProps {
  category: GalleryCategoryDetail;
}

function AlbumCardList({
  category,
  safeFrom,
}: {
  category: GalleryCategoryDetail;
  safeFrom: string | null;
}) {
  const { t } = useLanguage();

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5 sm:gap-5">
      {category.albums.map((album, index) => {
        const photoCountLabelEn =
          album.photoCount === 1 ? "1 Photo" : `${album.photoCount} Photos`;
        const photoCountLabelKn = `${album.photoCount} ಚಿತ್ರಗಳು`;
        const baseAlbumHref = `/gallery/${category.slug}/${encodeURIComponent(album.slug)}`;
        const albumHref = appendFromParam(baseAlbumHref, safeFrom);

        return (
          <Reveal
            key={album.slug}
            variant="left-to-right"
            delay={(index % 4) * 0.08}
          >
            <Link
              href={albumHref}
              className="group flex items-center gap-3.5 sm:gap-4 temple-card-interactive p-3 sm:p-4 focus:outline-none focus:ring-2 focus:ring-[#6A0D01]"
            >
              {/* Cover Thumbnail on Left */}
              <div className="relative w-24 h-20 sm:w-28 sm:h-24 shrink-0 rounded-xl overflow-hidden bg-[#EFE6D4] border border-[#E5D3A3]">
                {album.coverImage ? (
                  <img
                    src={album.coverImage}
                    alt={t(album.title, album.titleKn)}
                    loading="lazy"
                    decoding="async"
                    className="w-full h-full object-cover object-center transition-transform duration-700 ease-out group-hover:scale-110 group-hover:translate-x-1"
                  />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-[#6A0D01]/40">
                    <Images className="w-8 h-8" />
                  </div>
                )}
              </div>

              {/* Year / Sub-Section Title + Explicit Photo Count */}
              <div className="flex-1 min-w-0 space-y-1">
                <h2 className="text-lg sm:text-xl font-bold text-[#6A0D01] leading-snug break-words">
                  {t(album.title, album.titleKn)}
                </h2>
                <p className="inline-flex items-center gap-1.5 text-xs sm:text-sm font-semibold text-[#5C3A21]">
                  <Images className="w-3.5 h-3.5 text-[#9A7214] shrink-0" />
                  <span>{t(photoCountLabelEn, photoCountLabelKn)}</span>
                </p>
              </div>

              {/* Clear "Open ->" Pill */}
              <span className="btn-temple-maroon rounded-full min-h-[38px] px-4 py-2 text-xs sm:text-sm shrink-0">
                <span>{t("Open", "ತೆರೆಯಿರಿ")}</span>
                <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-0.5 transition-transform" />
              </span>
            </Link>
          </Reveal>
        );
      })}
    </div>
  );
}

function AlbumCardGridWithContext({
  category,
}: {
  category: GalleryCategoryDetail;
}) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const safeFrom = normalizeSafeFromPath(searchParams.get("from"), pathname);

  return <AlbumCardList category={category} safeFrom={safeFrom} />;
}

export default function GalleryCategoryClient({
  category,
}: GalleryCategoryClientProps) {
  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F5EED1] text-[#1C1C1C]">
      <Header />

      <PageHeader
        backHref="/#gallery"
        backLabelEn="Back to Home"
        backLabelKn="ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ"
        eyebrowEn="TEMPLE PHOTO ARCHIVE"
        eyebrowKn="ಶ್ರೀ ಕ್ಷೇತ್ರದ ಚಿತ್ರ ಸಂಗ್ರಹ"
        titleEn={category.title}
        titleKn={category.titleKn}
        subtitleEn={category.description}
        subtitleKn={category.descriptionKn}
      />

      <main className="flex-1 min-w-0 max-w-full py-6 sm:py-10 md:py-12">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 sm:space-y-8">
          {/* Sub-Album Clickable Cards (Year or Sub-Section) */}
          <Suspense
            fallback={<AlbumCardList category={category} safeFrom={null} />}
          >
            <AlbumCardGridWithContext category={category} />
          </Suspense>
        </div>
      </main>

      <Footer />
    </div>
  );
}
