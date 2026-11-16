import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    // Admin background images go through a Server Action: 5 MB image plus multipart overhead.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    // Backdrops (Bunny Storage pull zone) and episode thumbnails (Bunny Stream CDN).
    remotePatterns: [new URL("https://*.b-cdn.net/**")],
  },
  partialPrefetching: true,
  turbopack: {
    root: __dirname,
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
