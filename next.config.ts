import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    // Admin background images go through a Server Action: 5 MB image plus multipart overhead.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    // Backdrops and episode thumbnails, in the public Cloud Storage bucket. Backdrops uploaded
    // before the move to Cloud Storage are still on the old Bunny CDN until they are replaced.
    remotePatterns: [
      new URL("https://storage.googleapis.com/**"),
      new URL("https://*.b-cdn.net/**"),
    ],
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
