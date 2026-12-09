import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://shri-durgaparameshwari-ullur.vercel.app";

export const DEFAULT_OG_IMAGE = {
  url: "/assets/website-assets/first-temple-2008.png",
  alt: "Shree Durgaparameshwari Sannidhana (Regd.), Ullur",
};

export function createSocialMetadata({
  title,
  description,
  url,
  image = DEFAULT_OG_IMAGE,
}: {
  title: string;
  description: string;
  url: string;
  image?: { url: string; alt: string };
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      url,
      siteName: "Shree Durgaparameshwari Sannidhana (Regd.), Ullur",
      locale: "en_IN",
      alternateLocale: ["kn_IN"],
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [image.url],
    },
  };
}
