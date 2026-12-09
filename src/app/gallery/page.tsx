import { Suspense } from "react";
import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { siteData } from "@/data/siteData";
import { createSocialMetadata } from "@/lib/siteConfig";
import { getFocusedGalleryData } from "@/lib/gallery.server";
import { normalizeSafeFromPath } from "@/lib/returnContext";
import FocusedGalleryClient from "@/components/FocusedGalleryClient";

const galleryTitle = `Temple Photo Gallery | ${siteData.trustName}`;
const galleryDescription = `Explore Varshik Pooja, Sharannavaratri, and sacred festival photo galleries from ${siteData.trustName} (${siteData.trustNameKn}), Ullur.`;

export const metadata: Metadata = {
  title: galleryTitle,
  description: galleryDescription,
  ...createSocialMetadata({
    title: galleryTitle,
    description: galleryDescription,
    url: "/gallery",
  }),
};

type GallerySearchParams = Promise<{
  category?: string | string[];
  from?: string | string[];
}>;

function firstParam(value: string | string[] | undefined): string {
  if (Array.isArray(value)) {
    return value[0]?.trim() || "";
  }
  return value?.trim() || "";
}

async function FocusedGalleryContent({
  searchParams,
}: {
  searchParams: GallerySearchParams;
}) {
  const resolved = await searchParams;
  const categoryParam = firstParam(resolved.category);
  const rawFromParam = firstParam(resolved.from);
  const lowerFromParam = rawFromParam.toLowerCase();

  if (!categoryParam) {
    redirect("/#gallery");
  }

  const data = getFocusedGalleryData(categoryParam);
  if (!data) {
    redirect("/#gallery");
  }

  const source =
    lowerFromParam === "education-trust" ||
    rawFromParam === "/donate/education-trust"
      ? "education-trust"
      : lowerFromParam === "events" || rawFromParam.startsWith("/events")
        ? "events"
        : "default";

  const resolvedFromPath =
    lowerFromParam === "education-trust"
      ? "/donate/education-trust"
      : lowerFromParam === "events"
        ? "/#events"
        : normalizeSafeFromPath(rawFromParam, "/gallery");

  return (
    <FocusedGalleryClient
      data={data}
      source={source}
      fromPath={resolvedFromPath}
    />
  );
}

export default function GalleryPage({
  searchParams,
}: {
  searchParams: GallerySearchParams;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen bg-[#FAF7F2] flex items-center justify-center px-4 text-sm font-semibold text-[#7A1C1C]">
          Loading gallery photos...
        </div>
      }
    >
      <FocusedGalleryContent searchParams={searchParams} />
    </Suspense>
  );
}
