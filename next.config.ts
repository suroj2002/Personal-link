import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  images: {
    // Avatar uchun tashqi rasm manbalariga ruxsat (masalan, GitHub avatari)
    remotePatterns: [
      { protocol: "https", hostname: "avatars.githubusercontent.com" },
      { protocol: "https", hostname: "github.com" },
    ],
  },
};

export default nextConfig;
