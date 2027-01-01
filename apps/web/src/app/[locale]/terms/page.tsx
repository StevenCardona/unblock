import type { Metadata } from 'next';

import { getPublicLocale } from '@/i18n/getPublicLocale';
import { LegalPage } from '@/modules/marketing/components/LegalDocument/LegalPage';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    locale: await getPublicLocale(),
    titleKey: 'marketing.legal.terms.title',
    descriptionKey: 'marketing.legal.terms.metaDescription',
    path: '/terms',
  });
}

export default async function TermsPage() {
  await getPublicLocale();

  return <LegalPage kind="terms" />;
}
