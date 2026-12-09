import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { siteData } from "@/data/siteData";
import { createSocialMetadata } from "@/lib/siteConfig";
import {
  GALLERY_CATEGORY_SLUGS,
  getGalleryCategory,
  isGalleryCategorySlug,
} from "@/lib/gallery.server";
import GalleryCategoryClient from "@/components/GalleryCategoryClient";

export function generateStaticParams() {
  return GALLERY_CATEGORY_SLUGS.map((category) => ({
    category,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string }>;
}): Promise<Metadata> {
  const { category } = await params;

  if (!isGalleryCategorySlug(category)) {
    return {
      title: `Album Not Found | ${siteData.trustName}`,
    };
  }

  const detail = getGalleryCategory(category);
  const categoryTitle = `${detail.title} | Temple Gallery | ${siteData.trustName}`;
  const categoryDescription = `${detail.description} (${detail.titleKn})`;

  return {
    title: categoryTitle,
    description: categoryDescription,
    alternates: {
      canonical: `/gallery/${detail.slug}`,
    },
    ...createSocialMetadata({
      title: categoryTitle,
      description: categoryDescription,
      url: `/gallery/${detail.slug}`,
    }),
  };
}

export default async function GalleryCategoryPage({
  params,
}: {
  params: Promise<{ category: string }>;
}) {
  const { category } = await params;

  if (!isGalleryCategorySlug(category)) {
    notFound();
  }

  const detail = getGalleryCategory(category);

  return <GalleryCategoryClient category={detail} />;
}
