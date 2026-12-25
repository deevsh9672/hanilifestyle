import type { NextConfig } from "next";

const backendApiUrl = (process.env.BACKEND_API_URL || "").replace(/\/+$/, "");
const allowedFrontendOrigin = (
  process.env.FRONTEND_URL || "https://hanilifestyle.vercel.app"
).replace(/\/+$/, "");

const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "res.cloudinary.com",
      },
    ],
  },
  serverExternalPackages: ["mongoose", "bcryptjs", "nodemailer"],
  async rewrites() {
    // Set BACKEND_API_URL=https://hanilifestyle.onrender.com on Vercel
    // to proxy /api/* calls to Render while keeping auth cookies same-origin.
    // Do NOT set BACKEND_API_URL on Render itself.
    if (!backendApiUrl) return { beforeFiles: [], afterFiles: [], fallback: [] };
    return {
      beforeFiles: [
        {
          source: "/api/:path*",
          destination: `${backendApiUrl}/api/:path*`,
        },
      ],
      afterFiles: [],
      fallback: [],
    };
  },
  async headers() {
    return [
      {
        source: "/(.*)",
        headers: [
          { key: "X-Content-Type-Options", value: "nosniff" },
          { key: "X-Frame-Options", value: "SAMEORIGIN" },
          { key: "Referrer-Policy", value: "strict-origin-when-cross-origin" },
          {
            key: "Permissions-Policy",
            value: "camera=(), microphone=(), geolocation=()",
          },
        ],
      },
      {
        source: "/api/:path*",
        headers: [
          { key: "Access-Control-Allow-Origin", value: allowedFrontendOrigin },
          { key: "Access-Control-Allow-Credentials", value: "true" },
          {
            key: "Access-Control-Allow-Methods",
            value: "GET,POST,PUT,PATCH,DELETE,OPTIONS",
          },
          {
            key: "Access-Control-Allow-Headers",
            value: "Content-Type, Authorization, X-Requested-With, x-razorpay-signature",
          },
        ],
      },
    ];
  },
};

export default nextConfig;
