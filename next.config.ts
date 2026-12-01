import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The photos and logo still live on the current site. Serving them through this origin
  // lets WebGL use them as textures (browsers block cross-origin textures).
  async rewrites() {
    return [{ source: "/img/:path*", destination: "https://www.design9studio.in/assets/images/:path*" }];
  },
};

export default nextConfig;
