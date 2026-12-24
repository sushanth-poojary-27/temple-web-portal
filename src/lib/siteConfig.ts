import type { Metadata } from "next";

export const SITE_URL =
  process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "") ||
  "https://www.shridurgaparameshwariullur.org.in";

export const DEFAULT_OG_IMAGE = {
  url: "/og-image.jpg",
  width: 1024,
  height: 1024,
  type: "image/jpeg",
  alt: "Shri Durga Parameshwari Sannidhana, Ullur",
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
  image?: {
    url: string;
    width?: number;
    height?: number;
    type?: string;
    alt: string;
  };
}): Pick<Metadata, "openGraph" | "twitter"> {
  return {
    openGraph: {
      type: "website",
      url,
      siteName: "Shri Durgaparameshwari Sannidhana (Regd.), Ullur",
      locale: "en_IN",
      alternateLocale: ["kn_IN"],
      title,
      description,
      images: [image],
    },
    twitter: {
      card: "summary",
      title,
      description,
      images: [image.url],
    },
  };
}
