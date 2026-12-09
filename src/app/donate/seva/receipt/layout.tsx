import type { Metadata } from "next";
import type { ReactNode } from "react";
import { siteData } from "@/data/siteData";

export const metadata: Metadata = {
  title: `Seva & Donation Receipt | ${siteData.trustName}`,
  description: `Official digital Seva and Trust Donation receipt confirmation for ${siteData.trustName} (${siteData.trustNameKn}), Ullur.`,
  robots: {
    index: false,
    follow: false,
  },
};

export default function ReceiptLayout({ children }: { children: ReactNode }) {
  return children;
}
