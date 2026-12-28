import type { MetadataRoute } from "next";
import { APP_NAME, APP_SHORT_NAME, BRAND_BACKGROUND, BRAND_THEME_COLOR, DESCRIPTION } from "@/lib/branding";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: APP_NAME,
    short_name: APP_SHORT_NAME,
    description: DESCRIPTION,
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: BRAND_BACKGROUND,
    theme_color: BRAND_THEME_COLOR,
    icons: [
      { src: "/xend-icon.jpg", sizes: "128x128", type: "image/jpeg", purpose: "any" },
      { src: "/xend-icon.jpg", sizes: "256x256", type: "image/jpeg", purpose: "any maskable" },
    ],
  };
}