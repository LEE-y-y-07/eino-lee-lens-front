import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

const withNextIntl = createNextIntlPlugin('./src/i18n/request.ts');

const backendBase = process.env.NEXT_PUBLIC_API_BASE_URL || 'http://localhost:8080';

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async rewrites() {
    return [
      { source: '/api/:path*', destination: `${backendBase}/api/:path*` },
      { source: '/sse/:path*', destination: `${backendBase}/sse/:path*` },
      { source: '/mcp/:path*', destination: `${backendBase}/mcp/:path*` },
    ];
  },
};

export default withNextIntl(nextConfig);
