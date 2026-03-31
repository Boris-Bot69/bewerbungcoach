/** @type {import('next').NextConfig} */
const nextConfig = {
  output: "export",
  basePath: "/bewerbungcoach",
  images: {
    unoptimized: true,
    remotePatterns: [
      {
        protocol: "https",
        hostname: "*.supabase.co",
      },
    ],
  },
};

module.exports = nextConfig;
