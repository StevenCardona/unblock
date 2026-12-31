import type { MetadataRoute } from 'next';
import { getTranslations } from 'next-intl/server';

import { routing } from '@/i18n/routing';
import { routes } from '@/shared/constants/routes';
import { siteConfig } from '@/shared/seo/siteConfig';

/** What the browser needs to install the web as an app. One file for everyone, so it is in Spanish. */
export default async function manifest(): Promise<MetadataRoute.Manifest> {
  const translate = await getTranslations({ locale: routing.defaultLocale });

  return {
    id: routes.map(),
    name: siteConfig.brand,
    short_name: siteConfig.brand,
    description: translate('marketing.welcome.metaDescription'),
    lang: routing.defaultLocale,
    start_url: routes.map(),
    scope: '/',
    display: 'standalone',
    // A manifest cannot read CSS variables: --color-night and --color-page of globals.css
    theme_color: '#1c1846',
    background_color: '#f6f5fb',
    icons: [
      { src: '/icons/icon-192.png', sizes: '192x192', type: 'image/png' },
      { src: '/icons/icon-512.png', sizes: '512x512', type: 'image/png' },
      { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' },
    ],
  };
}
