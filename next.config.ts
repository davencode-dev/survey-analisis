import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  eslint: {
    // Lint runs as a separate informational CI job.
    ignoreDuringBuilds: true,
  },
  typescript: {
    // Type-checking runs as a separate informational CI job.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
