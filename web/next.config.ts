import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // node:sqlite is a Node built-in (DatabaseSync); no native addons required.
  eslint: {
    // Lint separately via `bun run lint`; CI/local SWC quirks shouldn't block builds.
    ignoreDuringBuilds: true,
  },
};

export default nextConfig;
