import { env } from '@/env';

const siteUrl = new URL(env.NEXT_PUBLIC_SITE_URL);

/** The only place that names the product, whose name is still provisional (D-77). */
export const siteConfig = {
  brand: 'Unblock',
  url: siteUrl,
  // Crawlers may only enter the published site
  isPublished: siteUrl.hostname !== 'localhost',
};
