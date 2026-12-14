import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/",
    name: "我要学英语",
    short_name: "我要学英语",
    lang: "zh-CN",
    start_url: "/tracks",
    scope: "/",
    display: "standalone",
    background_color: "#FAF1E2",
    theme_color: "#FAF1E2",
    icons: [
      { src: "/app-icons/icon-192.png", sizes: "192x192", type: "image/png" },
      { src: "/app-icons/icon-512.png", sizes: "512x512", type: "image/png" },
    ],
  };
}
