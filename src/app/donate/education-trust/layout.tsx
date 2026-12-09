import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteData } from "@/data/siteData";
import { createSocialMetadata } from "@/lib/siteConfig";

const eduTitle = `Education & General Trust Fund (Vidyanidhi) | ${siteData.trustName}`;
const eduDescription = `Contribute to Vidyanidhi student scholarships, Annadana, and temple welfare initiatives at ${siteData.trustName} (${siteData.trustNameKn}), Ullur.`;

export const metadata: Metadata = {
  title: eduTitle,
  description: eduDescription,
  alternates: {
    canonical: "/donate/education-trust",
  },
  ...createSocialMetadata({
    title: eduTitle,
    description: eduDescription,
    url: "/donate/education-trust",
  }),
};

export default function EducationTrustLayout({
  children,
}: {
  children: ReactNode;
}) {
  return children;
}
