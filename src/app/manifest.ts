import type { MetadataRoute } from "next";
import { pwaColors } from "@/libs/pwaColors";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Baby Due Date Calculator",
    short_name: "Baby Due Date",
    description: "Track your pregnancy and calculate your due date.",
    start_url: "/",
    scope: "/",
    display: "standalone",
    background_color: pwaColors.canvas,
    theme_color: pwaColors.theme,
    icons: [
      {
        src: "/android-chrome-192x192.png",
        sizes: "192x192",
        type: "image/png",
      },
      {
        src: "/android-chrome-512x512.png",
        sizes: "512x512",
        type: "image/png",
      },
    ],
  };
}
