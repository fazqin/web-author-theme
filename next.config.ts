import type { NextConfig } from "next"

const nextConfig: NextConfig = {
  experimental: {
    serverActions: {
      bodySizeLimit: "50mb",
    },
  },
  async headers() {
    return [
      {
        // Pastikan dokumen HTML tidak di-cache oleh browser pengguna terlalu lama agar deployment baru langsung terlihat
        source: "/((?!_next/static|_next/image|favicon.ico|models/|logo-Asterisc.svg|gecko.glb).*)",
        headers: [
          {
            key: "Cache-Control",
            value: "public, max-age=0, must-revalidate",
          },
          {
            key: "CDN-Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=300",
          },
          {
            key: "Vercel-CDN-Cache-Control",
            value: "public, s-maxage=60, stale-while-revalidate=300",
          },
        ],
      },
    ]
  },
}

export default nextConfig

