"use client";

import type { ResolvedCommitteeMember } from "@/data/committee";
import { useLanguage } from "@/context/LanguageContext";

interface CommitteeMemberCardProps {
  member: ResolvedCommitteeMember;
  showSubGroupLabel?: boolean;
}

function CornerFiligree({ className = "" }: { className?: string }) {
  return (
    <svg
      viewBox="0 0 32 32"
      fill="none"
      aria-hidden="true"
      className={className}
    >
      <path
        d="M3 29 V9 C3 5.5 5.5 3 9 3 H29"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
      />
      <path
        d="M7 22 V11 C7 8.5 8.5 7 11 7 H22"
        stroke="currentColor"
        strokeWidth="1.1"
        strokeLinecap="round"
      />
      <path
        d="M11 11 C13 7 17 7 15 11 C13 13 10 13 11 11 Z"
        fill="currentColor"
        fillOpacity="0.6"
      />
      <circle cx="5.5" cy="5.5" r="1.4" fill="currentColor" />
    </svg>
  );
}

export default function CommitteeMemberCard({
  member,
  showSubGroupLabel = false,
}: CommitteeMemberCardProps) {
  const { t } = useLanguage();

  return (
    <div className="group relative overflow-hidden flex-1 w-full h-full min-w-0 rounded-xl bg-[linear-gradient(155deg,#FFFDF8_0%,#FAF0D6_58%,#F1DFB6_100%)] border border-[#D8BC82] hover:border-[#F0AE3B] ring-1 ring-inset ring-white/85 shadow-[0_6px_18px_-4px_rgba(106,13,1,0.12)] hover:shadow-[0_14px_28px_-8px_rgba(106,13,1,0.18)] transition-[transform,border-color,box-shadow] duration-200 ease-out hover:-translate-y-1 active:scale-[0.985] motion-reduce:transition-none motion-reduce:transform-none px-3 py-5 sm:px-4 sm:py-6 [@media(orientation:landscape)_and_(max-height:500px)]:p-2.5 flex flex-col items-center justify-between text-center">
      {/* 4 Gold Corner Filigree Accents */}
      <CornerFiligree className="absolute top-1.5 left-1.5 w-7 h-7 [@media(orientation:landscape)_and_(max-height:500px)]:w-4 [@media(orientation:landscape)_and_(max-height:500px)]:h-4 text-[#D4A037]/55 pointer-events-none" />
      <CornerFiligree className="absolute top-1.5 right-1.5 w-7 h-7 [@media(orientation:landscape)_and_(max-height:500px)]:w-4 [@media(orientation:landscape)_and_(max-height:500px)]:h-4 text-[#D4A037]/55 pointer-events-none scale-x-[-1]" />
      <CornerFiligree className="absolute bottom-1.5 left-1.5 w-7 h-7 [@media(orientation:landscape)_and_(max-height:500px)]:w-4 [@media(orientation:landscape)_and_(max-height:500px)]:h-4 text-[#D4A037]/55 pointer-events-none scale-y-[-1]" />
      <CornerFiligree className="absolute bottom-1.5 right-1.5 w-7 h-7 [@media(orientation:landscape)_and_(max-height:500px)]:w-4 [@media(orientation:landscape)_and_(max-height:500px)]:h-4 text-[#D4A037]/55 pointer-events-none scale-x-[-1] scale-y-[-1]" />

      {/* Top Group: Double-Bezel Portrait + Member Name */}
      <div className="relative z-10 w-full flex flex-col items-center">
        <div className="w-24 h-24 sm:w-28 sm:h-28 [@media(orientation:landscape)_and_(max-height:500px)]:w-14 [@media(orientation:landscape)_and_(max-height:500px)]:h-14 [@media(orientation:landscape)_and_(max-height:500px)]:p-0.5 [@media(orientation:landscape)_and_(max-height:500px)]:border-2 [@media(orientation:landscape)_and_(max-height:500px)]:ring-2 aspect-square rounded-full p-1 bg-[#FFFDF8] border-[2.5px] border-[#6A0D01] ring-[3px] ring-[#F0AE3B] shadow-sm overflow-hidden shrink-0">
          <div className="w-full h-full rounded-full overflow-hidden">
            <img
              src={member.image}
              alt={t(member.name, member.nameKn)}
              loading="lazy"
              decoding="async"
              className="w-full h-full object-cover object-top transition-transform duration-500 ease-out group-hover:scale-110"
            />
          </div>
        </div>

        <h4 className="mt-3.5 [@media(orientation:landscape)_and_(max-height:500px)]:mt-2 min-w-0 max-w-full text-sm sm:text-base [@media(orientation:landscape)_and_(max-height:500px)]:text-[11px] font-bold text-[#1C1C1C] text-center leading-snug [@media(orientation:landscape)_and_(max-height:500px)]:leading-tight break-words">
          {t(member.name, member.nameKn)}
        </h4>
      </div>

      {/* Bottom Group: Strict Fixed-Size Maroon & Gold Role Pill */}
      <div className="relative z-10 w-full flex flex-col items-center">
        <p className="mt-3 [@media(orientation:landscape)_and_(max-height:500px)]:mt-2 w-full max-w-[11.5rem] h-[2.35rem] [@media(orientation:landscape)_and_(max-height:500px)]:h-auto [@media(orientation:landscape)_and_(max-height:500px)]:min-h-[1.85rem] shrink-0 px-2.5 [@media(orientation:landscape)_and_(max-height:500px)]:px-1.5 [@media(orientation:landscape)_and_(max-height:500px)]:py-0.5 rounded-full bg-gradient-to-r from-[#580A01] via-[#7A1002] to-[#580A01] border border-[#F0AE3B]/80 text-[#FFFDF8] text-[9.5px] sm:text-[10px] [@media(orientation:landscape)_and_(max-height:500px)]:text-[9.5px] font-semibold uppercase tracking-wide flex items-center justify-center text-center leading-[1.15] overflow-hidden shadow-xs">
          <span className="line-clamp-2 break-words">
            {t(member.role, member.roleKn)}
          </span>
        </p>

        {/* Optional Subtle Sub-Label (Women's Wing vs Advisory Committee) */}
        {showSubGroupLabel && member.subGroupLabel && member.subGroupLabelKn && (
          <p className="mt-1.5 text-[10px] sm:text-[11px] [@media(orientation:landscape)_and_(max-height:500px)]:text-[9.5px] font-medium text-[#7A4B1E] text-center leading-tight break-words">
            {t(member.subGroupLabel, member.subGroupLabelKn)}
          </p>
        )}
      </div>
    </div>
  );
}
