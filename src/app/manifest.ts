import type { MetadataRoute } from "next";

// Lets browsers install Memento as an app.
export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Memento",
    short_name: "Memento",
    description: "AI meeting notes: transcripts, summaries and action items.",
    start_url: "/dashboard",
    display: "standalone",
    background_color: "#0a0a0a",
    theme_color: "#0a0a0a",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon.png", sizes: "180x180", type: "image/png" },
    ],
  };
}
