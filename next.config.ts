import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  // The dev badge sits over the page in screenshots; it has no place in the app.
  devIndicators: false,
};

export default nextConfig;
