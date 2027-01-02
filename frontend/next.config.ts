import type { NextConfig } from "next";

const api = process.env.NEXT_PUBLIC_API_URL?.replace(/\/+$/, "");
if (!api) console.warn("NEXT_PUBLIC_API_URL is not set, so sign-in will not work. See .env.example");

const nextConfig: NextConfig = {
  images: { formats: ["image/avif", "image/webp"] },
  // The browser calls the API at this website's own address, and the website passes the call on. If the page called an
  // API on another domain, browsers would drop the sign-in cookie (SameSite=Lax), and nobody could stay signed in.
  rewrites: async () => (api ? [{ source: "/api/v1/:path*", destination: `${api}/:path*` }] : []),
};

export default nextConfig;
