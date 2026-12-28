import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "NEARLI — Feel closer, wherever life takes you.",
    short_name: "NEARLI",
    description:
      "Private two-person rooms to play games, go on virtual dates, and save shared memories together.",
    start_url: "/",
    display: "standalone",
    theme_color: "#F7F3ED",
    background_color: "#F7F3ED",
    icons: [
      {
        src: "/icon",
        sizes: "32x32",
        type: "image/png",
      },
    ],
  };
}
