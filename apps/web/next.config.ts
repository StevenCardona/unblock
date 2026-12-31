import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { env } from './src/env.ts';

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  typedRoutes: true,
  poweredByHeader: false,
  transpilePackages: ['@unblock/contracts'],
  experimental: {
    // Two root layouts leave no common one for unknown URLs (routing-and-rendering.md §1)
    globalNotFound: true,
  },
  rewrites() {
    return Promise.resolve([{ source: '/api/:path*', destination: `${env.API_URL}/api/:path*` }]);
  },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
