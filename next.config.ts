import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  /* config options here */
  cacheComponents: true,
  experimental: {
    // Admin background images go through a Server Action: 5 MB image plus multipart overhead.
    serverActions: { bodySizeLimit: "6mb" },
  },
  images: {
    // Backdrop images, in the public Cloud Storage bucket. Video posters come from the streaming
    // API as short-lived signed links and are shown unoptimized.
    remotePatterns: [new URL("https://storage.googleapis.com/**")],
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
