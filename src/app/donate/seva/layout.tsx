import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteData } from "@/data/siteData";
import { createSocialMetadata } from "@/lib/siteConfig";

const sevaTitle = `Online Seva Booking | ${siteData.trustName}`;
const sevaDescription = `Book Sankalpa poojas and sacred Sevas online at ${siteData.trustName} (${siteData.trustNameKn}), Ullur with instant digital receipt.`;

export const metadata: Metadata = {
  title: sevaTitle,
  description: sevaDescription,
  alternates: {
    canonical: "/donate/seva",
  },
  ...createSocialMetadata({
    title: sevaTitle,
    description: sevaDescription,
    url: "/donate/seva",
  }),
};

export default function SevaLayout({ children }: { children: ReactNode }) {
  return children;
}
