import type { MetadataRoute } from "next";

/** Lets a phone or computer add Tarazu to its home screen, like an app. */
export default function manifest(): MetadataRoute.Manifest {
  return {
    id: "/app",
    name: "Tarazu",
    short_name: "Tarazu",
    description: "Sales, stock and khata for shops in Pakistan",
    start_url: "/app",
    scope: "/",
    display: "standalone",
    background_color: "#f3f4f2",
    theme_color: "#f5b51b",
    icons: [
      { src: "/icon.svg", sizes: "any", type: "image/svg+xml" },
      { src: "/apple-icon", sizes: "512x512", type: "image/png" },
      // The same picture may also be cut to a circle, because the mark stays inside it.
      { src: "/apple-icon", sizes: "512x512", type: "image/png", purpose: "maskable" },
    ],
    shortcuts: [{ name: "New sale", url: "/app/sell" }],
  };
}
