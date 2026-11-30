import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "QuickConvert — Browser Video Converter",
    short_name: "QuickConvert",
    description:
      "Free, privacy-first browser-based video-to-video converter for MP4, WebM, MOV, AVI, and MKV.",
    start_url: "/",
    display: "standalone",
    background_color: "#f8fafc",
    theme_color: "#7549F5",
  };
}
