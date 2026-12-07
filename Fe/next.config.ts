import './node-compat.js';
import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  allowedDevOrigins: ['localhost', '127.0.0.1', '192.168.31.250'],
  images: {
    formats: ['image/avif', 'image/webp'],
    minimumCacheTTL: 2678400,
    remotePatterns: [
      { protocol: 'https', hostname: 'images.unsplash.com' },
      { protocol: 'https', hostname: 'flagcdn.com' },
      { protocol: 'https', hostname: 'api.dynatours.com' },
      { protocol: 'https', hostname: 'dynatours.com' },
      { protocol: 'https', hostname: 'www.dynatours.com' },
      { protocol: 'https', hostname: 'backdyna.logiclabz.in' },
    ],
  },

  async rewrites() {
    const apiOrigin = process.env.NEXT_PUBLIC_API_URL
      ? process.env.NEXT_PUBLIC_API_URL.replace(/\/api$/, '')
      : (process.env.NODE_ENV === 'production' ? 'https://api.dynatours.com' : 'http://127.0.0.1:8000');
    return [
      {
        source: '/storage/:path*',
        destination: `${apiOrigin}/storage/:path*`,
      },
    ];
  },

  async redirects() {
    return [
      {
        source: '/blog',
        destination: 'https://dynatours.blogspot.com/',
        permanent: false,
      },
      {
        source: '/blogs',
        destination: 'https://dynatours.blogspot.com/',
        permanent: false,
      },
      {
        source: '/blogs/:slug*',
        destination: 'https://dynatours.blogspot.com/',
        permanent: false,
      },
      {
        source: '/terms-of-service',
        destination: '/terms-and-conditions',
        permanent: true,
      },
      {
        source: '/faq',
        destination: '/faqs',
        permanent: true,
      },
    ];
  },
};

export default nextConfig;
