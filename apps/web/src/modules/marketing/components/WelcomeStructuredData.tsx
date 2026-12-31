import { useLocale } from 'next-intl';

import { buildLanguageAlternates } from '@/shared/seo/buildLanguageAlternates';
import { JsonLd } from '@/shared/seo/JsonLd';
import { siteConfig } from '@/shared/seo/siteConfig';

/** Who runs the site and what the site is, for search engines (seo.md §6). */
export function WelcomeStructuredData() {
  const locale = useLocale();
  const siteUrl = siteConfig.url.href;
  const organizationId = `${siteUrl}#organization`;

  return (
    <JsonLd
      structuredData={{
        '@context': 'https://schema.org',
        '@graph': [
          {
            '@type': 'Organization',
            '@id': organizationId,
            name: siteConfig.brand,
            url: siteUrl,
            logo: new URL('/logo/mark.svg', siteConfig.url).href,
          },
          {
            '@type': 'WebSite',
            name: siteConfig.brand,
            url: buildLanguageAlternates('/')[locale],
            inLanguage: locale,
            publisher: { '@id': organizationId },
          },
        ],
      }}
    />
  );
}
