import { env } from '@/env';
import { brandName } from '@/shared/constants/brandName';

const siteUrl = new URL(env.NEXT_PUBLIC_SITE_URL);

/** Server only: it reads the environment. Browser code takes the name from `brandName`. */
export const siteConfig = {
  brand: brandName,
  url: siteUrl,
  // Crawlers may only enter the published site
  isPublished: siteUrl.hostname !== 'localhost',
};
