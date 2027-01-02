import type { NextConfig } from 'next';
import createNextIntlPlugin from 'next-intl/plugin';

import { env } from './src/env.ts';

const nextConfig: NextConfig = {
  cacheComponents: true,
  typedRoutes: true,
  poweredByHeader: false,
  // With agentUpgrade below: the root AGENTS.md is the only one, next dev must not write another here
  agentRules: false,
  transpilePackages: ['@unblock/contracts'],
  experimental: { agentUpgrade: false },
  headers() {
    // Also covers what has no HTML to say it, such as files (admin.md)
    return Promise.resolve([{ source: '/:path*', headers: [{ key: 'X-Robots-Tag', value: 'noindex, nofollow' }] }]);
  },
  rewrites() {
    return Promise.resolve([{ source: '/api/:path*', destination: `${env.API_URL}/api/:path*` }]);
  },
};

export default createNextIntlPlugin('./src/i18n/request.ts')(nextConfig);
