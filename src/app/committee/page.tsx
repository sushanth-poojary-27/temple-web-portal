import type { Metadata } from "next";
import { siteData } from "@/data/siteData";
import { createSocialMetadata } from "@/lib/siteConfig";
import { COMMITTEE_TERM_META } from "@/data/committee";
import { getCommitteeSections } from "@/lib/committee.server";
import CommitteePageClient from "@/components/CommitteePageClient";

const committeeTitle = `Managing Committee & Temple Priests (2026–2028) | ${siteData.trustName}`;
const committeeDescription = `${COMMITTEE_TERM_META.termFullBadge} — ${siteData.trustName} (${siteData.trustNameKn}).`;

export const metadata: Metadata = {
  title: committeeTitle,
  description: committeeDescription,
  alternates: {
    canonical: "/committee",
  },
  ...createSocialMetadata({
    title: committeeTitle,
    description: committeeDescription,
    url: "/committee",
  }),
};

export default function CommitteePage() {
  const sections = getCommitteeSections();

  return <CommitteePageClient sections={sections} />;
}
