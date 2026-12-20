import type { NextConfig } from "next";

const isProd = process.env.NODE_ENV === "production" && !process.env.KEEP_LAB;

const config: NextConfig = {
  reactStrictMode: true,
  distDir: process.env.NEXT_DIST_DIR || ".next",
  images: { formats: ["image/avif", "image/webp"], qualities: [75, 80] },
  // /lab and /style are look-development pages; keep them out of production.
  async redirects() {
    return isProd
      ? [
          { source: "/lab", destination: "/", permanent: false },
          { source: "/style", destination: "/", permanent: false },
        ]
      : [];
  },
};

export default config;
