"use client";

import Link from "next/link";
import {
  CalendarDays,
  ChevronRight,
  HeartHandshake,
  Images,
  Landmark,
  PhoneCall,
  Users,
  type LucideIcon,
} from "lucide-react";
import { motion } from "motion/react";
import { useLanguage } from "@/context/LanguageContext";

interface QuickAccessItem {
  id: string;
  href: string;
  labelEn: string;
  labelKn: string;
  Icon: LucideIcon;
}

const QUICK_ACCESS_ITEMS: QuickAccessItem[] = [
  {
    id: "about",
    href: "/#about",
    labelEn: "About Temple & Trust",
    labelKn: "ಕ್ಷೇತ್ರ ಪರಿಚಯ ಮತ್ತು ಟ್ರಸ್ಟ್",
    Icon: Landmark,
  },
  {
    id: "committee",
    href: "/#committee",
    labelEn: "Managing Committee",
    labelKn: "ವ್ಯವಸ್ಥಾಪನಾ ಸಮಿತಿ",
    Icon: Users,
  },
  {
    id: "events",
    href: "/#events",
    labelEn: "Festivals & Events",
    labelKn: "ಉತ್ಸವ ಮತ್ತು ಕಾರ್ಯಕ್ರಮ",
    Icon: CalendarDays,
  },
  {
    id: "gallery",
    href: "/gallery",
    labelEn: "Gallery",
    labelKn: "ಚಿತ್ರ ಸಂಗ್ರಹ",
    Icon: Images,
  },
  {
    id: "donate",
    href: "/#donate",
    labelEn: "Seva & Donation",
    labelKn: "ಸೇವೆ ಮತ್ತು ದೇಣಿಗೆ",
    Icon: HeartHandshake,
  },
  {
    id: "contact",
    href: "/#contact",
    labelEn: "Contact Us",
    labelKn: "ಸಂಪರ್ಕಿಸಿ",
    Icon: PhoneCall,
  },
];

export default function QuickAccessStrip() {
  const { t } = useLanguage();

  return (
    <section
      aria-label={t("Temple Quick Access", "ಶ್ರೀ ಕ್ಷೇತ್ರದ ಶೀಘ್ರ ಸಂಪರ್ಕ")}
      className="relative z-20 w-full bg-[#F5EED1]/85 border-y border-[#E5D3A3] py-5 sm:py-6 px-2.5 sm:px-6 lg:px-8"
    >
      <nav
        aria-label={t("Quick Navigation Links", "ಶೀಘ್ರ ಸಂಚಾರ ಕೊಂಡಿಗಳು")}
        className="max-w-7xl mx-auto space-y-2"
      >
        <p className="text-center text-xs sm:text-sm font-semibold text-[#6A0D01] px-2">
          {t(
            "Tap any option below to go directly there",
            "ನೇರವಾಗಿ ಹೋಗಲು ಕೆಳಗಿನ ಯಾವುದಾದರೂ ಆಯ್ಕೆಯನ್ನು ಒತ್ತಿರಿ"
          )}
        </p>

        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-1 sm:gap-2">
          {QUICK_ACCESS_ITEMS.map(({ id, href, labelEn, labelKn, Icon }, index) => (
            <motion.div
              key={id}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              whileHover={{ y: -3 }}
              whileTap={{ scale: 0.98 }}
              transition={{
                opacity: {
                  duration: 0.5,
                  delay: index * 0.05,
                  ease: [0.22, 1, 0.36, 1],
                },
                y: { type: "spring", stiffness: 420, damping: 28 },
                scale: { type: "spring", stiffness: 420, damping: 28 },
              }}
              className="h-full"
            >
              <Link
                href={href}
                className="group relative h-full bg-[#FFFDF8] border border-[#E5D3A3] rounded-xl min-h-[88px] sm:min-h-[96px] flex flex-col items-center justify-center gap-1.5 px-2.5 py-3 text-center shadow-xs transition-[background-color,border-color,box-shadow] duration-200 hover:border-[#6A0D01] hover:bg-[#FFF6DC]/70 hover:shadow-md focus:outline-none focus-visible:ring-2 focus-visible:ring-[#6A0D01]"
              >
                <ChevronRight
                  aria-hidden="true"
                  className="w-3.5 h-3.5 text-[#9A7214] group-hover:text-[#6A0D01] group-hover:translate-x-0.5 transition-[color,transform] duration-200 absolute top-2 right-2"
                />
                <span className="w-10 h-10 sm:w-11 sm:h-11 rounded-full bg-[#F5EED1]/80 border-[1.5px] border-[#F0AE3B] flex items-center justify-center text-[#6A0D01] group-hover:bg-[#6A0D01] group-hover:text-[#F0AE3B] group-hover:-translate-y-0.5 group-hover:scale-110 group-hover:-rotate-3 shadow-2xs transition-[background-color,color,transform] duration-200 ease-out">
                  <Icon className="w-4 h-4 sm:w-5 sm:h-5 shrink-0 group-hover:scale-110 transition-transform duration-200" />
                </span>
                <span className="text-[11px] sm:text-xs font-bold text-[#1C1C1C] group-hover:text-[#6A0D01] leading-snug break-words">
                  {t(labelEn, labelKn)}
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </nav>
    </section>
  );
}
