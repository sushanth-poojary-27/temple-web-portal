import { Suspense } from "react";
import { redirect } from "next/navigation";
import { getFocusedGalleryData } from "@/lib/gallery.server";
import FocusedGalleryClient from "@/components/FocusedGalleryClient";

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
  const fromParam = firstParam(resolved.from).toLowerCase();

  if (!categoryParam) {
    redirect("/#gallery");
  }

  const data = getFocusedGalleryData(categoryParam);
  if (!data) {
    redirect("/#gallery");
  }

  const source =
    fromParam === "education-trust"
      ? "education-trust"
      : fromParam === "events"
        ? "events"
        : "default";

  return <FocusedGalleryClient data={data} source={source} />;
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
