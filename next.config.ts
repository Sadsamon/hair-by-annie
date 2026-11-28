import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  async redirects() {
    // French is the default language: the bare address opens the French site.
    return [{ source: "/", destination: "/fr", permanent: false }];
  },
};

export default nextConfig;
