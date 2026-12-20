import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Photos live in Vercel Blob and are served as-is; no image optimizer needed.
    unoptimized: true,
  },
};

export default nextConfig;
