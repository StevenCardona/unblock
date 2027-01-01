import type { Metadata } from 'next';

import { getPublicLocale } from '@/i18n/getPublicLocale';
import { LegalPage } from '@/modules/marketing/components/LegalDocument/LegalPage';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    locale: await getPublicLocale(),
    titleKey: 'marketing.legal.privacy.title',
    descriptionKey: 'marketing.legal.privacy.metaDescription',
    path: '/privacy',
  });
}

export default async function PrivacyPage() {
  await getPublicLocale();

  return <LegalPage kind="privacy" />;
}
