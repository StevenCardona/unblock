import type { MetadataRoute } from 'next';

import { siteConfig } from '@/shared/seo/siteConfig';

const privatePaths = [
  '/api/',
  '/sign-in',
  '/sign-up',
  '/verify',
  '/forgot-password',
  '/onboarding',
  '/map',
  '/study',
  '/play',
  '/placement',
  '/profile',
  '/store',
  '/avatar',
  '/offline',
];

export default function robots(): MetadataRoute.Robots {
  if (!siteConfig.isPublished) {
    return { rules: { userAgent: '*', disallow: '/' } };
  }

  return {
    rules: { userAgent: '*', allow: '/', disallow: privatePaths },
    sitemap: new URL('/sitemap.xml', siteConfig.url).href,
  };
}
