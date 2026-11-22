import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      // 3 ta tilda HTML slaydlar yuklanganda ham limitga urilmasligi uchun
      bodySizeLimit: "10mb",
    },
  },
  images: {
    // Avatar uchun tashqi rasm manbalariga ruxsat (masalan, GitHub avatari)
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "github.com" },
    ],
  },
};

export default nextConfig;
