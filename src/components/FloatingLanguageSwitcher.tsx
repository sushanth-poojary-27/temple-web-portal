"use client";

import { useLanguage } from "@/context/LanguageContext";

/** Global floating 2-line language switcher synced with LanguageContext across all routes. */
export default function FloatingLanguageSwitcher() {
  const { language, toggleLanguage } = useLanguage();
  const isEnglish = language === "en";

  return (
    <div className="fixed bottom-3 right-3 sm:bottom-5 sm:right-5 [@media(max-height:500px)]:bottom-2 [@media(max-height:500px)]:right-2 z-40 print:hidden">
      <button
        type="button"
        onClick={toggleLanguage}
        aria-label={isEnglish ? "Read in Kannada" : "Read in English"}
        className="flex flex-col items-center justify-center text-center rounded-full border border-[#F0AE3B] bg-[#6A0D01]/95 hover:bg-[#520a01] backdrop-blur-sm shadow-lg cursor-pointer px-3.5 py-1.5 sm:px-4 sm:py-2 [@media(max-height:500px)]:px-3 [@media(max-height:500px)]:py-1 hover:scale-[1.03] active:scale-[0.98] transition-transform"
      >
        <span className="text-xs sm:text-[13px] [@media(max-height:500px)]:text-[11px] font-semibold leading-tight text-white whitespace-nowrap">
          {isEnglish ? "ಕನ್ನಡದಲ್ಲಿ ಓದಿ" : "Read in English"}
        </span>
        <span className="text-[10px] sm:text-[11px] [@media(max-height:500px)]:text-[9px] font-medium leading-tight text-[#F0AE3B] whitespace-nowrap mt-0.5">
          {isEnglish ? "ಇಲ್ಲಿ ಒತ್ತಿ" : "Click here"}
        </span>
      </button>
    </div>
  );
}
