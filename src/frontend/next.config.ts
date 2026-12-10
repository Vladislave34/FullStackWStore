import {NextConfig} from 'next';

const nextConfig: NextConfig = {
    images: {
            remotePatterns: [
                {
                    protocol: "https",
                    hostname: "picsum.photos",
                },
                {
                    protocol: "http",
                    hostname: "192.168.64.3",
                    port: "9000",
                },
            ],
        },
        async rewrites() {
            return [
                   {
                          source: '/api/:path*',
                          destination: 'http://192.168.64.3:8080/api/:path*',
                   },
            ];
        },
};


export default nextConfig
