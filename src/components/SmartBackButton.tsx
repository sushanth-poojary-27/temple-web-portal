"use client";

import { Suspense } from "react";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { useLanguage } from "@/context/LanguageContext";
import { getSafeReturnTarget } from "@/lib/returnContext";

const DEFAULT_BACK_PILL_CLASSES =
  "btn-temple-pill bg-white/10 hover:bg-[#F0AE3B] text-white hover:text-[#1C1C1C] border border-[#F0AE3B]/75 shadow-xs";

interface StaticBackLinkProps {
  href: string;
  labelEn: string;
  labelKn: string;
  className: string;
}

function StaticBackLink({
  href,
  labelEn,
  labelKn,
  className,
}: StaticBackLinkProps) {
  const { t } = useLanguage();

  return (
    <Link href={href} className={className}>
      <ArrowLeft className="w-4 h-4 shrink-0" />
      <span>{t(labelEn, labelKn)}</span>
    </Link>
  );
}

export interface SmartBackButtonProps {
  defaultHref: string;
  defaultLabelEn: string;
  defaultLabelKn: string;
  className?: string;
  fromOverride?: string | null;
}

function SmartBackButtonInner({
  defaultHref,
  defaultLabelEn,
  defaultLabelKn,
  className = DEFAULT_BACK_PILL_CLASSES,
  fromOverride,
}: SmartBackButtonProps) {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const rawFrom =
    fromOverride !== undefined ? fromOverride : searchParams.get("from");

  const target = getSafeReturnTarget(
    rawFrom,
    defaultHref,
    defaultLabelEn,
    defaultLabelKn,
    pathname
  );

  return (
    <StaticBackLink
      href={target.href}
      labelEn={target.labelEn}
      labelKn={target.labelKn}
      className={className}
    />
  );
}

export default function SmartBackButton(props: SmartBackButtonProps) {
  const className = props.className ?? DEFAULT_BACK_PILL_CLASSES;

  return (
    <Suspense
      fallback={
        <StaticBackLink
          href={props.defaultHref}
          labelEn={props.defaultLabelEn}
          labelKn={props.defaultLabelKn}
          className={className}
        />
      }
    >
      <SmartBackButtonInner {...props} className={className} />
    </Suspense>
  );
}
