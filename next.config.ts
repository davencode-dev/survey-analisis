import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    // Type-checking runs as a separate informational CI job.
    ignoreBuildErrors: true,
  },
};

export default nextConfig;
