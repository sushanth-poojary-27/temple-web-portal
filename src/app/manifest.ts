import type { MetadataRoute } from "next";
import { siteData } from "@/data/siteData";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: siteData.trustName,
    short_name: siteData.shortName,
    description: `Official web portal of ${siteData.trustName}, ${siteData.fullAddress}`,
    start_url: "/",
    display: "standalone",
    background_color: "#F5EED1",
    theme_color: "#6A0D01",
    icons: [
      {
        src: "/icon.png",
        sizes: "512x512",
        type: "image/png",
      },
      {
        src: "/apple-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    ],
  };
}
