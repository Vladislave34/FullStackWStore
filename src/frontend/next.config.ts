import { NextConfig } from 'next';

const internalApiUrl = process.env.INTERNAL_API_URL || 'http://192.168.64.3:8080';

const nextConfig: NextConfig = {
  output: 'standalone',
  images: {
    remotePatterns: [
      {
        protocol: 'https',
        hostname: 'picsum.photos',
      },
      {
        protocol: 'http',
        hostname: '192.168.64.3',
        port: '9000',
      },
      {
        protocol: 'https',
        hostname: 'wstore-api.v1dkos.tech',
      },
    ],
  },
  async rewrites() {
    return [
      {
        source: '/api/:path*',
        destination: `${internalApiUrl}/api/:path*`,
      },
    ];
  },
};

export default nextConfig;