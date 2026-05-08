import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Lint is run as a separate CI job; skip the redundant check during build.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
