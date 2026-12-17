"use client";

import { CheckCircle2 } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import PageHeader from "@/components/PageHeader";
import Reveal from "@/components/Reveal";

const CONTRIBUTIONS = [
  {
    en: "Designed and developed the responsive bilingual (English & Kannada) web portal for the Sannidhana and Education Trust using Next.js, React, and TypeScript.",
    kn: "ಸನ್ನಿಧಾನ ಮತ್ತು ಎಜುಕೇಶನ್ ಟ್ರಸ್ಟ್‌ಗಾಗಿ Next.js, React ಮತ್ತು TypeScript ಬಳಸಿ ದ್ವಿಭಾಷಾ (ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ) ವೆಬ್ ಪೋರ್ಟಲ್ ವಿನ್ಯಾಸ ಮತ್ತು ಅಭಿವೃದ್ಧಿ.",
  },
  {
    en: "Implemented server-side Seva booking and Education Trust donation payment workflows with HMAC-SHA256 verification and automated PDF receipt email delivery.",
    kn: "ಸೇವಾ ಬುಕಿಂಗ್ ಹಾಗೂ ಎಜುಕೇಶನ್ ಟ್ರಸ್ಟ್ ದೇಣಿಗೆ ಪಾವತಿ ವ್ಯವಸ್ಥೆ, HMAC-SHA256 ಪರಿಶೀಲನೆ ಮತ್ತು ಸ್ವಯಂಚಾಲಿತ ಪಿಡಿಎಫ್ ರಸೀದಿ ಇಮೇಲ್ ವಿತರಣಾ ವ್ಯವಸ್ಥೆಯ ನಿರ್ಮಾಣ.",
  },
  {
    en: "Configured API rate limiting, HTTP security headers, input validation, technical SEO metadata, and live production deployment.",
    kn: "API ಭದ್ರತಾ ನಿಯಂತ್ರಣ (rate limiting), HTTP ಸೆಕ್ಯುರಿಟಿ ಹೆಡರ್ಸ್, ಇನ್‌ಪುಟ್ ಪರಿಶೀಲನೆ, ತಾಂತ್ರಿಕ SEO ಮೆಟಾಡೇಟಾ ಮತ್ತು ಲೈವ್ ವೆಬ್‌ಸೈಟ್ ಪ್ರಕಟಣೆ.",
  },
  {
    en: "Set up and configured the temple's official Google Business Profile and online digital listing to help devotees find verified timings, location, and contact details.",
    kn: "ಭಕ್ತರಿಗೆ ದರ್ಶನ ಸಮಯ, ಸ್ಥಳ ಮತ್ತು ಸಂಪರ್ಕ ಮಾಹಿತಿ ಸುಲಭವಾಗಿ ಲಭಿಸುವಂತೆ Google Business Profile (ಡಿಜಿಟಲ್ ಮಾಹಿತಿ ಪಟ್ಟಿ) ಸ್ಥಾಪನೆ ಮತ್ತು ಆನ್‌ಲೈನ್ ಹುಡುಕಾಟ ಉಪಸ್ಥಿತಿಯ ಬೆಂಬಲ.",
  },
] as const;

export default function CreditsPageClient() {
  const { t } = useLanguage();

  return (
    <div className="min-h-screen w-full max-w-full overflow-x-clip flex flex-col bg-[#F5EED1] text-[#1C1C1C]">
      <Header />

      <PageHeader
        backHref="/"
        backLabelEn="Back to Home"
        backLabelKn="ಮುಖಪುಟಕ್ಕೆ ಹಿಂತಿರುಗಿ"
        eyebrowEn="OFFICIAL ACKNOWLEDGEMENT"
        eyebrowKn="ಅಧಿಕೃತ ಕೃತಜ್ಞತೆ"
        titleEn="Website & Digital Credits"
        titleKn="ವೆಬ್‌ಸೈಟ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಕೊಡುಗೆ"
      />

      <main className="flex-1 min-w-0 max-w-full py-8 sm:py-12 md:py-14">
        <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          <Reveal variant="card-open">
            <article className="temple-card p-6 sm:p-8 md:p-10 border-t-[3px] border-t-[#6A0D01]">
              <h2 className="text-xl sm:text-2xl font-bold text-[#6A0D01] text-center">
                {t(
                  "Website & Digital Credits",
                  "ವೆಬ್‌ಸೈಟ್ ಮತ್ತು ಡಿಜಿಟಲ್ ಕೊಡುಗೆ"
                )}
              </h2>

              <p className="text-sm sm:text-base text-[#1C1C1C]/90 leading-relaxed mt-4">
                {t(
                  "The official bilingual (English & Kannada) web portal for Shree Durgaparameshwari Sannidana (Regd.), Ullur and Shree Durgaparameshwari Education Trust was designed, developed, and deployed by Sushanth Poojary, a student of SVKM's Mithibai College (Autonomous), during his Full-Stack Software Developer Internship (9th November, 2026 to 11th December, 2026 — 5 weeks / 162 hours), alongside digital listing and Google Business Profile setup support for the Trust.",
                  "ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಸನ್ನಿಧಾನ (ರಿ.), ಉಳ್ಳೂರು ಹಾಗೂ ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಎಜುಕೇಶನ್ ಟ್ರಸ್ಟ್‌ನ ಅಧಿಕೃತ ದ್ವಿಭಾಷಾ (ಇಂಗ್ಲಿಷ್ ಮತ್ತು ಕನ್ನಡ) ವೆಬ್ ಪೋರ್ಟಲ್ ಅನ್ನು ಮುಂಬೈನ ಎಸ್.ವಿ.ಕೆ.ಎಂ ಮಿಥಿಬಾಯಿ ಕಾಲೇಜಿನ (ಸ್ವಾಯತ್ತ) ವಿದ್ಯಾರ್ಥಿ ಸುಶಾಂತ್ ಪೂಜಾರಿ ಅವರು 9 ನವೆಂಬರ್ 2026 ರಿಂದ 11 ಡಿಸೆಂಬರ್ 2026 ರವರೆಗೆ (5 ವಾರಗಳು / 162 ಗಂಟೆಗಳು) ತಮ್ಮ ಫುಲ್-ಸ್ಟ್ಯಾಕ್ ಸಾಫ್ಟ್‌ವೇರ್ ಡೆವಲಪರ್ ಇಂಟರ್ನ್‌ಶಿಪ್ ಅವಧಿಯಲ್ಲಿ ವಿನ್ಯಾಸಗೊಳಿಸಿ, ಅಭಿವೃದ್ಧಿಪಡಿಸಿ ಮತ್ತು ಪ್ರಕಟಿಸಿದ್ದಾರೆ. ಜೊತೆಗೆ ಟ್ರಸ್ಟ್‌ನ Google Business Profile ಮತ್ತು ಡಿಜಿಟಲ್ ಮಾಹಿತಿ ಪಟ್ಟಿಯ ಸ್ಥಾಪನೆಗೂ ಬೆಂಬಲ ನೀಡಿದ್ದಾರೆ."
                )}
              </p>

              <hr className="border-0 border-t border-[#E5D3A3] my-6" />

              <h3 className="text-base sm:text-lg font-bold text-[#6A0D01] mb-4">
                {t("Key Contributions", "ಪ್ರಮುಖ ಕೊಡುಗೆಗಳು")}
              </h3>

              <ul className="space-y-3.5">
                {CONTRIBUTIONS.map((item, idx) => (
                  <li key={idx} className="flex items-start gap-3">
                    <CheckCircle2
                      className="w-5 h-5 text-[#6A0D01] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span className="text-sm sm:text-base text-[#1C1C1C]/90 leading-relaxed">
                      {t(item.en, item.kn)}
                    </span>
                  </li>
                ))}
              </ul>
            </article>
          </Reveal>

          <p className="text-xs sm:text-sm text-[#5C4B3B] text-center leading-relaxed px-2">
            {t(
              "All website content, source code, and domain ownership belong exclusively to Shree Durgaparameshwari Sannidana (Regd.), Ullur / Shree Durgaparameshwari Education Trust.",
              "ಈ ವೆಬ್‌ಸೈಟ್‌ನ ಎಲ್ಲಾ ವಿಷಯ, ಮೂಲ ಕೋಡ್ ಮತ್ತು ಡೊಮೇನ್ ಮಾಲೀಕತ್ವವು ಸಂಪೂರ್ಣವಾಗಿ ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಸನ್ನಿಧಾನ (ರಿ.), ಉಳ್ಳೂರು / ಶ್ರೀ ದುರ್ಗಾಪರಮೇಶ್ವರಿ ಎಜುಕೇಶನ್ ಟ್ರಸ್ಟ್‌ಗೆ ಸೇರಿದೆ."
            )}
          </p>
        </div>
      </main>

      <Footer />
    </div>
  );
}
