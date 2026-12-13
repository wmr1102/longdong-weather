import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  typescript: {
    ignoreBuildErrors: true,
  },
  eslint: {
    ignoreDuringBuilds: true,
  },
  // 这一行是强制让网页去正确的地址加载 CSS 样式
  assetPrefix: 'https://longdong-weather.edgeone.dev',
};

export default nextConfig;