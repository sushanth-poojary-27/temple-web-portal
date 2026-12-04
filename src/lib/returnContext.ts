export interface ReturnTarget {
  href: string;
  labelEn: string;
  labelKn: string;
  isFromOrigin: boolean;
}

export function normalizeSafeFromPath(
  fromParam: string | null | undefined,
  currentPathname?: string | null
): string | null {
  if (!fromParam) return null;
  const trimmed = fromParam.trim();
  if (!trimmed) return null;

  // Enforce same-origin relative path only
  if (!trimmed.startsWith("/") || trimmed.startsWith("//")) return null;
  if (trimmed.includes("://") || trimmed.includes("\\")) return null;
  if (/[\r\n\t]/.test(trimmed)) return null;

  const targetPathname = trimmed.split(/[?#]/)[0];
  if (currentPathname && targetPathname === currentPathname) {
    return null;
  }

  return trimmed;
}

export function getSafeReturnTarget(
  fromParam: string | null | undefined,
  defaultHref: string,
  defaultLabelEn: string,
  defaultLabelKn: string,
  currentPathname?: string | null
): ReturnTarget {
  const safePath = normalizeSafeFromPath(fromParam, currentPathname);
  if (!safePath) {
    return {
      href: defaultHref,
      labelEn: defaultLabelEn,
      labelKn: defaultLabelKn,
      isFromOrigin: false,
    };
  }

  const pathname = safePath.split(/[?#]/)[0];

  if (
    pathname === "/events/varshika-utsava" ||
    pathname === "/events/varshik-pooja"
  ) {
    return {
      href: safePath,
      labelEn: "Back to Varshik Pooja",
      labelKn: "ವಾರ್ಷಿಕ ಪೂಜೆಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  if (
    pathname === "/events/sharannavaratri-mahotsava" ||
    pathname === "/events/sharannavaratri"
  ) {
    return {
      href: safePath,
      labelEn: "Back to Sharannavaratri",
      labelKn: "ಶರನ್ನವರಾತ್ರಿಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  if (
    pathname === "/events/monthly-sankranti-hunnime" ||
    pathname.startsWith("/events/")
  ) {
    return {
      href: safePath,
      labelEn: "Back to Event Details",
      labelKn: "ಉತ್ಸವದ ವಿವರಗಳಿಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  if (pathname === "/donate/seva") {
    return {
      href: safePath,
      labelEn: "Back to Seva Booking",
      labelKn: "ಸೇವಾ ಬುಕಿಂಗ್‌ಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  if (pathname === "/donate/education-trust") {
    return {
      href: safePath,
      labelEn: "Back to Education Trust",
      labelKn: "ಶಿಕ್ಷಣ ಟ್ರಸ್ಟ್‌ಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  if (pathname === "/gallery" || pathname.startsWith("/gallery/")) {
    return {
      href: safePath,
      labelEn: "Back to Gallery",
      labelKn: "ಗ್ಯಾಲರಿಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  if (pathname === "/committee") {
    return {
      href: safePath,
      labelEn: "Back to Managing Committee",
      labelKn: "ಆಡಳಿತ ಮಂಡಳಿಗೆ ಹಿಂತಿರುಗಿ",
      isFromOrigin: true,
    };
  }

  return {
    href: safePath,
    labelEn: defaultLabelEn,
    labelKn: defaultLabelKn,
    isFromOrigin: true,
  };
}

export function appendFromParam(
  href: string,
  fromPath: string | null | undefined
): string {
  const safeFrom = normalizeSafeFromPath(fromPath);
  if (!safeFrom) return href;
  if (/[?&]from=/.test(href)) return href;

  const hashIndex = href.indexOf("#");
  const base = hashIndex >= 0 ? href.slice(0, hashIndex) : href;
  const hash = hashIndex >= 0 ? href.slice(hashIndex) : "";
  const separator = base.includes("?") ? "&" : "?";
  const encodedFrom = /[?&#=]/.test(safeFrom)
    ? encodeURIComponent(safeFrom)
    : safeFrom;

  return `${base}${separator}from=${encodedFrom}${hash}`;
}
