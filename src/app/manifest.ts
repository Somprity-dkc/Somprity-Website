import type { MetadataRoute } from "next";

/** Installable-app metadata. Bangla, because that is the site's own language. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "সম্প্রীতি — শেয়ার করার আগে যাচাই করুন",
    short_name: "সম্প্রীতি",
    description:
      "ধর্মীয় বিদ্বেষ ও গুজব প্রতিরোধে বাংলাদেশের তরুণদের উদ্যোগ: জেলাভিত্তিক ঘটনাচিত্র, ফ্যাক্ট-চেকিং ও নির্দেশিকা।",
    start_url: "/",
    display: "standalone",
    background_color: "#f4f4f2",
    theme_color: "#f4f4f2",
    lang: "bn",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
