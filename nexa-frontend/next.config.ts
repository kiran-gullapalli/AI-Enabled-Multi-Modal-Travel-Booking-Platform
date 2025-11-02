import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // ✅ Completely ignore linting during build
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
