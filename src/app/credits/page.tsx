import type { Metadata } from "next";
import { SITE_URL, createSocialMetadata } from "@/lib/siteConfig";
import CreditsPageClient from "@/components/CreditsPageClient";

const creditsTitle =
  "Website & Digital Credits — Shree Durgaparameshwari Sannidana (Regd.), Ullur";
const creditsDescription =
  "Acknowledgement of Sushanth Poojary (SVKM's Mithibai College) as Website & Digital Contributor for the official bilingual web portal and Google Business Profile setup of Shree Durgaparameshwari Sannidana (Regd.), Ullur and Shree Durgaparameshwari Education Trust.";

export const metadata: Metadata = {
  title: creditsTitle,
  description: creditsDescription,
  alternates: {
    canonical: "/credits",
  },
  robots: {
    index: true,
    follow: true,
  },
  ...createSocialMetadata({
    title: creditsTitle,
    description: creditsDescription,
    url: "/credits",
  }),
};

const creditsJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebPage",
  name: creditsTitle,
  url: `${SITE_URL}/credits`,
  inLanguage: ["en", "kn"],
  description: creditsDescription,
  about: {
    "@type": "WebSite",
    name: "Shree Durgaparameshwari Sannidana (Regd.), Ullur",
    url: SITE_URL,
    creator: {
      "@type": "Person",
      name: "Sushanth Poojary",
      jobTitle: "Website & Digital Contributor",
      affiliation: {
        "@type": "CollegeOrUniversity",
        name: "SVKM's Mithibai College (Autonomous)",
      },
    },
  },
};

export default function CreditsPage() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(creditsJsonLd) }}
      />
      <CreditsPageClient />
    </>
  );
}
