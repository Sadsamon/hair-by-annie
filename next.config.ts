import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Product photos are sent with the admin form, so allow a little more than the default 1 MB.
  experimental: { serverActions: { bodySizeLimit: "4mb" } },
  async redirects() {
    // French is the default language: the bare address opens the French site.
    return [{ source: "/", destination: "/fr", permanent: false }];
  },
};

export default nextConfig;
