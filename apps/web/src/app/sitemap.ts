import type { MetadataRoute } from 'next';

import { routing } from '@/i18n/routing';
import { buildLanguageAlternates } from '@/shared/seo/buildLanguageAlternates';
import { publicRoutes } from '@/shared/seo/publicRoutes';
import { siteConfig } from '@/shared/seo/siteConfig';

export default function sitemap(): MetadataRoute.Sitemap {
  return publicRoutes.flatMap(({ path, priority }) => {
    const languages = buildLanguageAlternates(path);

    return routing.locales.map((locale) => ({
      url: languages[locale] ?? siteConfig.url.href,
      priority,
      alternates: { languages },
    }));
  });
}
