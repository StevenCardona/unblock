import type { LegalDocumentKind } from '@unblock/contracts/privacy/legal-document';
import { useLocale, useTranslations } from 'next-intl';

import { buildLanguageAlternates } from '@/shared/seo/buildLanguageAlternates';
import { JsonLd } from '@/shared/seo/JsonLd';
import { siteConfig } from '@/shared/seo/siteConfig';

type LegalStructuredDataProps = {
  kind: LegalDocumentKind;
};

export function LegalStructuredData({ kind }: LegalStructuredDataProps) {
  const locale = useLocale();
  const translate = useTranslations('marketing.legal');

  return (
    <JsonLd
      structuredData={{
        '@context': 'https://schema.org',
        '@type': 'WebPage',
        name: translate(`${kind}.title`),
        description: translate(`${kind}.metaDescription`),
        url: buildLanguageAlternates(`/${kind}`)[locale],
        inLanguage: locale,
        isPartOf: { '@type': 'WebSite', name: siteConfig.brand, url: buildLanguageAlternates('/')[locale] },
      }}
    />
  );
}
