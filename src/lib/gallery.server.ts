import fs from "node:fs";
import path from "node:path";
import type {
  FocusedGalleryData,
  FocusedGalleryGroup,
  GalleryAlbumPageData,
  GalleryCategoryDetail,
  GalleryCategorySlug,
  GalleryCategorySummary,
  GalleryPhoto,
  GalleryRecommendation,
  GallerySubAlbumSummary,
} from "@/types/gallery";
import { DAIJIWORLD_PRESS_REPORT_URL } from "@/data/siteData";

interface CategoryConfig {
  slug: GalleryCategorySlug;
  assetFolder: "varshik-pooja" | "navaratri" | "temple-and-sacred moments";
  title: string;
  titleKn: string;
  subtitle: string;
  subtitleKn: string;
  description: string;
  descriptionKn: string;
  subfoldersNumericDesc: boolean;
}

interface SubAlbumLabel {
  title: string;
  titleKn: string;
}

interface ScannedSubAlbum {
  summary: GallerySubAlbumSummary;
  photos: GalleryPhoto[];
}

const IMAGE_EXTENSIONS = new Set([".jpg", ".jpeg", ".png", ".webp"]);
const DAIJIWORLD_PRESS_FILENAME = "daijiworld-vardhantyotsava-2026.jpg";
const DAIJIWORLD_PHOTO_LABEL_EN =
  "Featured in Daijiworld News — Coverage of Our 19th Annual Pratishta Vardhantyotsava Pooja & Vidyanidhi Student Scholarship Drive • Verify Full Report on Daijiworld ↗";
const DAIJIWORLD_PHOTO_LABEL_KN =
  "ದೈಜಿವರ್ಲ್ಡ್ ಸುದ್ದಿಯಲ್ಲಿ ಪ್ರಕಟ — 19ನೇ ವಾರ್ಷಿಕ ಪ್ರತಿಷ್ಠಾ ವರ್ಧಂತ್ಯೋತ್ಸವ ಪೂಜೆ ಮತ್ತು ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ ಕಾರ್ಯಕ್ರಮದ ವರದಿ • ದೈಜಿವರ್ಲ್ಡ್‌ನಲ್ಲಿ ಪೂರ್ಣ ವರದಿ ನೋಡಿ ↗";

export const GALLERY_CATEGORY_SLUGS: GalleryCategorySlug[] = [
  "varshik-pooja",
  "navaratri",
  "temple-moments",
];

const CATEGORY_CONFIGS: Record<GalleryCategorySlug, CategoryConfig> = {
  "varshik-pooja": {
    slug: "varshik-pooja",
    assetFolder: "varshik-pooja",
    title: "Varshik Pooja",
    titleKn: "ವಾರ್ಷಿಕ ಪೂಜೆ",
    subtitle: "Annual festival celebrations across years",
    subtitleKn: "ವಾರ್ಷಿಕ ಪೂಜಾ ಮಹೋತ್ಸವದ ವರ್ಷವಾರು ಸಂಗ್ರಹ",
    description:
      "Select a year below to explore Varshik Pooja Mahotsava, Kalasha Pratishthe, and Annaprasada moments.",
    descriptionKn:
      "ವಾರ್ಷಿಕ ಪೂಜಾ ಮಹೋತ್ಸವ, ಕಲಶ ಪ್ರತಿಷ್ಠೆ ಮತ್ತು ಅನ್ನಪ್ರಸಾದದ ದೃಶ್ಯಗಳನ್ನು ವೀಕ್ಷಿಸಲು ವರ್ಷವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    subfoldersNumericDesc: true,
  },
  navaratri: {
    slug: "navaratri",
    assetFolder: "navaratri",
    title: "Navaratri",
    titleKn: "ನವರಾತ್ರಿ",
    subtitle: "Nine sacred nights of Devi Alankara",
    subtitleKn: "ಶ್ರೀ ದೇವಿಯ ನವರಾತ್ರಿ ಅಲಂಕಾರ ಮತ್ತು ಉತ್ಸವ",
    description:
      "Select a year below to browse Sharannavaratri Devi Alankara and Utsava celebrations.",
    descriptionKn:
      "ಶರನ್ನವರಾತ್ರಿ ದೇವಿ ಅಲಂಕಾರ ಮತ್ತು ಉತ್ಸವದ ದೃಶ್ಯಗಳನ್ನು ವೀಕ್ಷಿಸಲು ವರ್ಷವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    subfoldersNumericDesc: true,
  },
  "temple-moments": {
    slug: "temple-moments",
    assetFolder: "temple-and-sacred moments",
    title: "Temple & Sacred Moments",
    titleKn: "ಶ್ರೀ ಕ್ಷೇತ್ರದ ಪವಿತ್ರ ಕ್ಷಣಗಳು",
    subtitle: "Seva, community outreach & sacred events",
    subtitleKn: "ಪೂಜೆ, ಸಮಾಜ ಸೇವೆ ಮತ್ತು ವಿಶೇಷ ಕ್ಷಣಗಳು",
    description:
      "Choose a section below to view sacred poojas, social service initiatives, and special temple gatherings.",
    descriptionKn:
      "ಪೂಜಾ ಕೈಂಕರ್ಯಗಳು, ಸಮಾಜ ಸೇವೆ ಹಾಗೂ ವಿಶೇಷ ಕಾರ್ಯಕ್ರಮಗಳ ಚಿತ್ರಗಳನ್ನು ವೀಕ್ಷಿಸಲು ವಿಭಾಗವನ್ನು ಆಯ್ಕೆಮಾಡಿ.",
    subfoldersNumericDesc: false,
  },
};

const TEMPLE_MOMENTS_SUBFOLDER_LABELS: Record<string, SubAlbumLabel> = {
  "Donation-social-help": {
    title: "Donation & Social Help",
    titleKn: "ದೇಣಿಗೆ ಮತ್ತು ಸಮಾಜ ಸೇವೆ",
  },
  "events-organized-custom": {
    title: "Events Organized",
    titleKn: "ಆಯೋಜಿತ ವಿಶೇಷ ಕಾರ್ಯಕ್ರಮಗಳು",
  },
  "events-organized-extrenal": {
    title: "Events Organized (External)",
    titleKn: "ಹೊರಗಿನ ಆಯೋಜಿತ ಕಾರ್ಯಕ್ರಮಗಳು",
  },
  "great-personality": {
    title: "Great Personalities",
    titleKn: "ಗಣ್ಯ ವ್ಯಕ್ತಿಗಳು",
  },
  "monthly-pooname-pooja": {
    title: "Monthly Pooname Pooja",
    titleKn: "ಮಾಸಿಕ ಹುಣ್ಣಿಮೆ ಪೂಜೆ",
  },
};

const TEMPLE_MOMENTS_ORDER = [
  "monthly-pooname-pooja",
  "Donation-social-help",
  "events-organized-custom",
  "events-organized-extrenal",
  "great-personality",
];

export function isGalleryCategorySlug(
  value: string
): value is GalleryCategorySlug {
  return (GALLERY_CATEGORY_SLUGS as readonly string[]).includes(value);
}

function encodeUrlSegment(segment: string): string {
  return encodeURIComponent(segment);
}

function buildAssetUrl(
  assetFolder: CategoryConfig["assetFolder"],
  subFolder: string,
  filename: string
): string {
  return [
    "",
    "assets",
    encodeUrlSegment(assetFolder),
    encodeUrlSegment(subFolder),
    encodeUrlSegment(filename),
  ].join("/");
}

function isSupportedImageFile(filename: string): boolean {
  const ext = path.extname(filename).toLowerCase();
  return IMAGE_EXTENSIONS.has(ext);
}

function naturalCompare(a: string, b: string): number {
  return a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
}

function toSubAlbumLabel(
  folderName: string
): SubAlbumLabel & { isYear: boolean } {
  if (/^\d{4}$/.test(folderName)) {
    return {
      title: folderName,
      titleKn: folderName,
      isYear: true,
    };
  }

  const mapped = TEMPLE_MOMENTS_SUBFOLDER_LABELS[folderName];
  if (mapped) {
    return { ...mapped, isYear: false };
  }

  const formatted = folderName
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (ch) => ch.toUpperCase());

  return {
    title: formatted,
    titleKn: formatted,
    isYear: false,
  };
}

const FRIENDLY_PHOTO_MOTIFS: Record<string, { en: string; kn: string }> = {
  daiva: { en: "Daiva Darshana", kn: "ದೈವ ದರ್ಶನ" },
  devi: { en: "Devi Alankara", kn: "ದೇವಿ ಅಲಂಕಾರ" },
  dev: { en: "Devi Alankara", kn: "ದೇವಿ ಅಲಂಕಾರ" },
  kalashadevi: { en: "Kalasha Devi Pooja", kn: "ಕಲಶ ದೇವಿ ಪೂಜೆ" },
  poojashotkalshadevi: { en: "Kalasha Devi Pooja", kn: "ಕಲಶ ದೇವಿ ಪೂಜೆ" },
  annaprasada: { en: "Annaprasada Seva", kn: "ಅನ್ನಪ್ರಸಾದ ಸೇವೆ" },
  rangoli: { en: "Temple Rangoli", kn: "ರಂಗೋಲಿ ಅಲಂಕಾರ" },
  bhairava: { en: "Bhairava Sannidhi", kn: "ಭೈರವ ಸನ್ನಿಧಿ" },
  crowd: { en: "Devotees Gathering", kn: "ಭಕ್ತಾದಿಗಳ ಸಮಾಗಮ" },
  donation: { en: "Vidyanidhi & Community Seva", kn: "ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಸಮಾಜ ಸೇವೆ" },
  "great personalities": {
    en: "Honoured Guests & Dignitaries",
    kn: "ಗಣ್ಯ ಅತಿಥಿಗಳು",
  },
  "monthly pooja": { en: "Monthly Pooja Seva", kn: "ಮಾಸಿಕ ಪೂಜಾ ಸೇವೆ" },
  pooja: { en: "Sacred Pooja Ritual", kn: "ವಿಶೇಷ ಪೂಜಾ ವಿಧಿ" },
};

function formatReadableAlt(
  categoryTitle: string,
  categoryTitleKn: string,
  albumLabel: SubAlbumLabel,
  filename: string,
  index: number
): { alt: string; altKn: string } {
  if (filename.toLowerCase() === DAIJIWORLD_PRESS_FILENAME) {
    return {
      alt: "Daijiworld Press Report (Feb 4, 2026): 19th Annual Pratishta Vardhantyotsava & Educational Scholarship Programme at Ulloor Kshetra",
      altKn:
        "ದೈಜಿವರ್ಲ್ಡ್ ಪತ್ರಿಕಾ ವರದಿ (ಫೆಬ್ರವರಿ 4, 2026): ಉಳ್ಳೂರು ಕ್ಷೇತ್ರದ 19ನೇ ವಾರ್ಷಿಕ ಪ್ರತಿಷ್ಠಾ ವರ್ಧಂತ್ಯುತ್ಸವ ಮತ್ತು ವಿದ್ಯಾರ್ಥಿವೇತನ ಕಾರ್ಯಕ್ರಮ",
    };
  }

  let baseName = path
    .parse(filename)
    .name.replace(/[_-]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();

  // Strip duplicated album year prefix (e.g. "2026 daiva" inside album "2026")
  if (/^\d{4}$/.test(albumLabel.title)) {
    const yearPrefixRegex = new RegExp(`^${albumLabel.title}\\s+`, "i");
    baseName = baseName.replace(yearPrefixRegex, "").trim();
  }

  const normalizedKey = baseName.toLowerCase().replace(/\s*\d+$/, "").trim();
  const motif = FRIENDLY_PHOTO_MOTIFS[normalizedKey];
  if (motif) {
    return {
      alt: `${categoryTitle} - ${albumLabel.title} - ${motif.en}`,
      altKn: `${categoryTitleKn} - ${albumLabel.titleKn} - ${motif.kn}`,
    };
  }

  const isGenericName =
    /^(img[\s-]?\d+|whatsapp image|unnamed|file[\s_]?[0-9a-f]+|pjshos?t\s*\d*|pooja\s*shot\s*\d*|varshik\s*\d*)$/i.test(
      baseName
    );

  if (isGenericName || !baseName) {
    return {
      alt: `${categoryTitle} - ${albumLabel.title} - Photo ${index}`,
      altKn: `${categoryTitleKn} - ${albumLabel.titleKn} - ಚಿತ್ರ ${index}`,
    };
  }

  const cleanedLabel = baseName.replace(/([a-zA-Z])\(/g, "$1 (");

  return {
    alt: `${categoryTitle} - ${albumLabel.title} - ${cleanedLabel}`,
    altKn: `${categoryTitleKn} - ${albumLabel.titleKn} - ${cleanedLabel}`,
  };
}

function selectSubAlbumCover(
  categorySlug: GalleryCategorySlug,
  folderName: string,
  photos: GalleryPhoto[]
): string {
  if (photos.length === 0) return "";

  const nonPressPhotos = photos.filter(
    (photo) => photo.filename.toLowerCase() !== DAIJIWORLD_PRESS_FILENAME
  );
  const coverPool = nonPressPhotos.length > 0 ? nonPressPhotos : photos;

  if (categorySlug === "navaratri") {
    if (folderName === "2026") {
      const target =
        coverPool.find((photo) =>
          /un+amed\s*\(\s*15\s*\)/i.test(photo.filename)
        ) ??
        coverPool.find((photo) => photo.filename.includes("15")) ??
        coverPool[0];
      return target.src;
    }
    if (folderName === "2025") {
      const target =
        coverPool.find(
          (photo) => photo.filename.toLowerCase() === "img-20251005-wa0014.jpg"
        ) ?? coverPool[0];
      return target.src;
    }
  }

  if (categorySlug === "varshik-pooja") {
    if (folderName === "2018") {
      const target =
        coverPool.find((photo) => /pjshot7/i.test(photo.filename)) ??
        coverPool[0];
      return target.src;
    }

    const exactDevi = coverPool.find((photo) =>
      /(^|[-_\s])devi\b/i.test(path.parse(photo.filename).name)
    );
    const anyDevi = coverPool.find((photo) => /devi/i.test(photo.filename));
    return (exactDevi ?? anyDevi ?? coverPool[0]).src;
  }

  if (categorySlug === "temple-moments") {
    if (folderName === "monthly-pooname-pooja") {
      const target =
        coverPool.find((photo) =>
          photo.filename
            .toLowerCase()
            .includes("a3e081fda88f18388cb2ac8d")
        ) ?? coverPool[0];
      return target.src;
    }
    if (
      folderName === "events-organized-custom" ||
      folderName === "events-organized-extrenal"
    ) {
      const target =
        coverPool.find(
          (photo) => photo.filename.toLowerCase() === "img-20261017-wa0015.jpg"
        ) ?? coverPool[0];
      return target.src;
    }
    if (folderName === "Donation-social-help") {
      const target =
        coverPool.find(
          (photo) => photo.filename.toLowerCase() === "2026-donation.jpg"
        ) ?? coverPool[0];
      return target.src;
    }
    if (folderName === "great-personality") {
      const target =
        coverPool.find(
          (photo) => photo.filename.toLowerCase() === "img-20260203-wa0031.jpg"
        ) ?? coverPool[0];
      return target.src;
    }
  }

  const preferred =
    coverPool.find((photo) => /devi/i.test(photo.filename)) ?? coverPool[0];
  return preferred.src;
}

const CATEGORY_CUSTOM_COVERS: Record<GalleryCategorySlug, string> = {
  "varshik-pooja": `/assets/website-assets/${encodeUrlSegment("Varshik Pooja Temple gallery.png")}`,
  navaratri: `/assets/website-assets/${encodeUrlSegment("navaratri temple gallery.png")}`,
  "temple-moments": `/assets/website-assets/${encodeUrlSegment("Temple Rituals and Sacred Moments gallery.png")}`,
};

function sortSubFolderNames(
  names: string[],
  config: CategoryConfig
): string[] {
  return [...names].sort((a, b) => {
    if (config.subfoldersNumericDesc) {
      const numA = Number(a);
      const numB = Number(b);
      if (!Number.isNaN(numA) && !Number.isNaN(numB)) {
        return numB - numA;
      }
      return naturalCompare(b, a);
    }

    const idxA = TEMPLE_MOMENTS_ORDER.indexOf(a);
    const idxB = TEMPLE_MOMENTS_ORDER.indexOf(b);
    if (idxA !== -1 && idxB !== -1) return idxA - idxB;
    if (idxA !== -1) return -1;
    if (idxB !== -1) return 1;
    return naturalCompare(a, b);
  });
}

function scanCategory(config: CategoryConfig): {
  summary: GalleryCategorySummary;
  subAlbums: ScannedSubAlbum[];
} {
  const rootDir = path.join(
    process.cwd(),
    "public",
    "assets",
    config.assetFolder
  );

  if (!fs.existsSync(rootDir)) {
    return {
      summary: {
        slug: config.slug,
        title: config.title,
        titleKn: config.titleKn,
        subtitle: config.subtitle,
        subtitleKn: config.subtitleKn,
        description: config.description,
        descriptionKn: config.descriptionKn,
        coverImage: CATEGORY_CUSTOM_COVERS[config.slug],
        albumCount: 0,
        photoCount: 0,
      },
      subAlbums: [],
    };
  }

  const subDirNames = sortSubFolderNames(
    fs
      .readdirSync(rootDir, { withFileTypes: true })
      .filter((entry) => entry.isDirectory())
      .map((entry) => entry.name),
    config
  );

  const subAlbums: ScannedSubAlbum[] = [];
  let totalPhotos = 0;

  for (const folderName of subDirNames) {
    const subDirPath = path.join(rootDir, folderName);
    const files = fs
      .readdirSync(subDirPath, { withFileTypes: true })
      .filter((entry) => entry.isFile() && isSupportedImageFile(entry.name))
      .map((entry) => entry.name)
      .sort(naturalCompare);

    if (files.length === 0) {
      continue;
    }

    const label = toSubAlbumLabel(folderName);
    const photos: GalleryPhoto[] = files.map((filename, idx) => {
      const { alt, altKn } = formatReadableAlt(
        config.title,
        config.titleKn,
        label,
        filename,
        idx + 1
      );
      const isDaijiworldPhoto =
        filename.toLowerCase() === DAIJIWORLD_PRESS_FILENAME;
      return {
        id: `${config.slug}-${folderName}-${idx + 1}`,
        src: buildAssetUrl(config.assetFolder, folderName, filename),
        filename,
        alt,
        altKn,
        albumSlug: folderName,
        albumTitle: label.title,
        albumTitleKn: label.titleKn,
        ...(isDaijiworldPhoto
          ? {
              externalUrl: DAIJIWORLD_PRESS_REPORT_URL,
              externalLabel: DAIJIWORLD_PHOTO_LABEL_EN,
              externalLabelKn: DAIJIWORLD_PHOTO_LABEL_KN,
            }
          : {}),
      };
    });

    const coverImage = selectSubAlbumCover(config.slug, folderName, photos);

    totalPhotos += photos.length;
    subAlbums.push({
      summary: {
        slug: folderName,
        title: label.title,
        titleKn: label.titleKn,
        coverImage,
        photoCount: photos.length,
        isYear: label.isYear,
      },
      photos,
    });
  }

  const categoryCover =
    CATEGORY_CUSTOM_COVERS[config.slug] ||
    subAlbums[0]?.summary.coverImage ||
    "";

  return {
    summary: {
      slug: config.slug,
      title: config.title,
      titleKn: config.titleKn,
      subtitle: config.subtitle,
      subtitleKn: config.subtitleKn,
      description: config.description,
      descriptionKn: config.descriptionKn,
      coverImage: categoryCover,
      albumCount: subAlbums.length,
      photoCount: totalPhotos,
    },
    subAlbums,
  };
}

export function getGalleryCategories(): GalleryCategorySummary[] {
  return GALLERY_CATEGORY_SLUGS.map(
    (slug) => scanCategory(CATEGORY_CONFIGS[slug]).summary
  );
}

export function getGalleryCategory(
  slug: GalleryCategorySlug
): GalleryCategoryDetail {
  const scanned = scanCategory(CATEGORY_CONFIGS[slug]);
  return {
    ...scanned.summary,
    albums: scanned.subAlbums.map((item) => item.summary),
  };
}

export function getAllGalleryAlbumParams(): Array<{
  category: GalleryCategorySlug;
  album: string;
}> {
  const params: Array<{ category: GalleryCategorySlug; album: string }> = [];
  for (const slug of GALLERY_CATEGORY_SLUGS) {
    const scanned = scanCategory(CATEGORY_CONFIGS[slug]);
    for (const item of scanned.subAlbums) {
      params.push({
        category: slug,
        album: item.summary.slug,
      });
    }
  }
  return params;
}

export function getGalleryAlbumPageData(
  categorySlug: GalleryCategorySlug,
  rawAlbumSlug: string
): GalleryAlbumPageData | null {
  let decodedAlbumSlug = rawAlbumSlug;
  try {
    decodedAlbumSlug = decodeURIComponent(rawAlbumSlug);
  } catch {
    decodedAlbumSlug = rawAlbumSlug;
  }

  const scanned = scanCategory(CATEGORY_CONFIGS[categorySlug]);
  const albumIndex = scanned.subAlbums.findIndex(
    (item) =>
      item.summary.slug === decodedAlbumSlug ||
      item.summary.slug === rawAlbumSlug
  );

  if (albumIndex === -1) {
    return null;
  }

  const currentAlbum = scanned.subAlbums[albumIndex];

  let nextAlbumRecommendation: GalleryRecommendation | null = null;
  if (scanned.subAlbums.length > 1) {
    const nextAlbum =
      scanned.subAlbums[(albumIndex + 1) % scanned.subAlbums.length];
    nextAlbumRecommendation = {
      label: `Check ${nextAlbum.summary.title}`,
      labelKn: `${nextAlbum.summary.titleKn} ನೋಡಿ`,
      href: `/gallery/${categorySlug}/${encodeUrlSegment(nextAlbum.summary.slug)}`,
    };
  }

  const currentCategoryIndex = GALLERY_CATEGORY_SLUGS.indexOf(categorySlug);
  const nextCategorySlug =
    GALLERY_CATEGORY_SLUGS[
      (currentCategoryIndex + 1) % GALLERY_CATEGORY_SLUGS.length
    ];
  const nextCategoryConfig = CATEGORY_CONFIGS[nextCategorySlug];
  const nextCategoryRecommendation: GalleryRecommendation = {
    label: `Explore ${nextCategoryConfig.title}`,
    labelKn: `${nextCategoryConfig.titleKn} ನೋಡಿ`,
    href: `/gallery/${nextCategoryConfig.slug}`,
  };

  return {
    category: scanned.summary,
    album: currentAlbum.summary,
    photos: currentAlbum.photos,
    nextAlbumRecommendation,
    nextCategoryRecommendation,
  };
}

function buildGroupsAndPhotos(subAlbums: ScannedSubAlbum[]): {
  groups: FocusedGalleryGroup[];
  photos: GalleryPhoto[];
} {
  const groups: FocusedGalleryGroup[] = subAlbums.map((item) => ({
    slug: item.summary.slug,
    title: item.summary.title,
    titleKn: item.summary.titleKn,
    photos: item.photos,
  }));
  const photos = subAlbums.flatMap((item) => item.photos);
  return { groups, photos };
}

export function getFocusedGalleryData(
  rawCategory: string
): FocusedGalleryData | null {
  const key = rawCategory.trim().toLowerCase();
  if (!key) {
    return null;
  }

  if (key === "varshik-pooja" || key === "varshika-utsava") {
    const config = CATEGORY_CONFIGS["varshik-pooja"];
    const scanned = scanCategory(config);
    const { groups, photos } = buildGroupsAndPhotos(scanned.subAlbums);
    if (photos.length === 0) return null;
    return {
      slug: "varshik-pooja",
      title: config.title,
      titleKn: config.titleKn,
      subtitle: config.subtitle,
      subtitleKn: config.subtitleKn,
      groups,
      photos,
    };
  }

  if (key === "navaratri" || key === "sharannavaratri-mahotsava") {
    const config = CATEGORY_CONFIGS.navaratri;
    const scanned = scanCategory(config);
    const { groups, photos } = buildGroupsAndPhotos(scanned.subAlbums);
    if (photos.length === 0) return null;
    return {
      slug: "navaratri",
      title: config.title,
      titleKn: config.titleKn,
      subtitle: config.subtitle,
      subtitleKn: config.subtitleKn,
      groups,
      photos,
    };
  }

  if (
    key === "monthly-pooname-pooja" ||
    key === "hunnime" ||
    key === "monthly-sankranti-hunnime"
  ) {
    const scanned = scanCategory(CATEGORY_CONFIGS["temple-moments"]);
    const subAlbum = scanned.subAlbums.find(
      (item) => item.summary.slug.toLowerCase() === "monthly-pooname-pooja"
    );
    if (!subAlbum || subAlbum.photos.length === 0) return null;
    const { groups, photos } = buildGroupsAndPhotos([subAlbum]);
    return {
      slug: "monthly-pooname-pooja",
      title: "Monthly Pooname & Hunnime Pooja",
      titleKn: "ಮಾಸಿಕ ಹುಣ್ಣಿಮೆ ಪೂಜೆ",
      subtitle: "Sacred monthly Hunnime and Sankranti pooja glimpses",
      subtitleKn: "ಮಾಸಿಕ ಹುಣ್ಣಿಮೆ ಮತ್ತು ಸಂಕ್ರಮಣ ಪೂಜೆಯ ಪವಿತ್ರ ದೃಶ್ಯಗಳು",
      groups,
      photos,
    };
  }

  if (
    key === "education-trust" ||
    key === "donation-social-help" ||
    key === "vidyanidhi"
  ) {
    const scanned = scanCategory(CATEGORY_CONFIGS["temple-moments"]);
    const subAlbum = scanned.subAlbums.find(
      (item) => item.summary.slug.toLowerCase() === "donation-social-help"
    );
    if (!subAlbum || subAlbum.photos.length === 0) return null;
    const { groups, photos } = buildGroupsAndPhotos([subAlbum]);
    return {
      slug: "education-trust",
      title: "Scholarship & Trust Impact",
      titleKn: "ವಿದ್ಯಾನಿಧಿ ಮತ್ತು ಟ್ರಸ್ಟ್ ಸೇವೆ",
      subtitle:
        "Vidyanidhi student scholarships, educational aid, and community service moments",
      subtitleKn:
        "ವಿದ್ಯಾನಿಧಿ ವಿದ್ಯಾರ್ಥಿವೇತನ, ಶೈಕ್ಷಣಿಕ ನೆರವು ಹಾಗೂ ಸಮಾಜ ಸೇವೆಯ ದೃಶ್ಯಗಳು",
      groups,
      photos,
    };
  }

  if (key === "temple-moments") {
    const config = CATEGORY_CONFIGS["temple-moments"];
    const scanned = scanCategory(config);
    const { groups, photos } = buildGroupsAndPhotos(scanned.subAlbums);
    if (photos.length === 0) return null;
    return {
      slug: "temple-moments",
      title: config.title,
      titleKn: config.titleKn,
      subtitle: config.subtitle,
      subtitleKn: config.subtitleKn,
      groups,
      photos,
    };
  }

  return null;
}
