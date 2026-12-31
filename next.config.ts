import type { NextConfig } from "next";

// Only this shop's Cloudinary account may be used with next/image.
const cloud = process.env.CLOUDINARY_CLOUD_NAME;

const nextConfig: NextConfig = {
  images: {
    remotePatterns: cloud
      ? [{ protocol: "https", hostname: "res.cloudinary.com", pathname: `/${cloud}/image/upload/**` }]
      : [],
  },
  /* config options here */
  experimental: {
    agentFeedback: true,
    // Product photos are uploaded through a Server Action.
    serverActions: { bodySizeLimit: "4mb" },
  },
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default nextConfig;
