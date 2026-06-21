/** @type {import('next').NextConfig} */
const nextConfig = {
  images: {
    remotePatterns: [
      {
        protocol: "https",
        hostname: "www.tunisianet.com.tn",
      },
      {
        protocol: "https",
        hostname: "tunisianet.com.tn",
      },
    ],
  },
};

module.exports = nextConfig;
