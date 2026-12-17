import type { MetadataRoute } from "next";
import { SITE_URL } from "@/lib/siteConfig";
import { eventsData } from "@/data/siteData";
import {
  GALLERY_CATEGORY_SLUGS,
  getAllGalleryAlbumParams,
} from "@/lib/gallery.server";

export default function sitemap(): MetadataRoute.Sitemap {
  const lastModified = new Date();

  const staticRoutes: MetadataRoute.Sitemap = [
    {
      url: SITE_URL,
      lastModified,
      changeFrequency: "weekly",
      priority: 1.0,
    },
    {
      url: `${SITE_URL}/committee`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/donate/seva`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/donate/education-trust`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/credits`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.3,
    },
  ];

  const eventRoutes: MetadataRoute.Sitemap = eventsData.map((event) => ({
    url: `${SITE_URL}/events/${event.slug}`,
    lastModified,
    changeFrequency: "monthly",
    priority: 0.8,
  }));

  const galleryCategoryRoutes: MetadataRoute.Sitemap =
    GALLERY_CATEGORY_SLUGS.map((slug) => ({
      url: `${SITE_URL}/gallery/${slug}`,
      lastModified,
      changeFrequency: "monthly",
      priority: 0.8,
    }));

  const galleryAlbumRoutes: MetadataRoute.Sitemap =
    getAllGalleryAlbumParams().map(({ category, album }) => ({
      url: `${SITE_URL}/gallery/${category}/${encodeURIComponent(album)}`,
      lastModified,
      changeFrequency: "yearly",
      priority: 0.7,
    }));

  return [
    ...staticRoutes,
    ...eventRoutes,
    ...galleryCategoryRoutes,
    ...galleryAlbumRoutes,
  ];
}
