import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';

import { getPublicLocale } from '@/i18n/getPublicLocale';
import { EnglishSuggestion } from '@/modules/marketing/components/EnglishSuggestion';
import { WelcomeClosing } from '@/modules/marketing/components/WelcomeClosing';
import { WelcomeFaq } from '@/modules/marketing/components/WelcomeFaq';
import { WelcomeHero } from '@/modules/marketing/components/WelcomeHero';
import { WelcomeHighlights } from '@/modules/marketing/components/WelcomeHighlights';
import { WelcomeHowItWorks } from '@/modules/marketing/components/WelcomeHowItWorks';
import { WelcomeStructuredData } from '@/modules/marketing/components/WelcomeStructuredData';
import { WelcomeWorlds } from '@/modules/marketing/components/WelcomeWorlds';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildMetadata({
    locale: await getPublicLocale(),
    titleKey: 'marketing.welcome.metaTitle',
    descriptionKey: 'marketing.welcome.metaDescription',
    path: '/',
  });
}

export default async function WelcomePage() {
  const locale = await getPublicLocale();
  const translate = await getTranslations('marketing.englishSuggestion');

  return (
    <>
      <WelcomeHero />
      <WelcomeHighlights />
      <WelcomeHowItWorks />
      <WelcomeWorlds />
      <WelcomeFaq />
      <WelcomeClosing />
      <WelcomeStructuredData />
      {locale === 'es' && (
        <EnglishSuggestion
          message={translate('message')}
          openLabel={translate('open')}
          closeLabel={translate('close')}
        />
      )}
    </>
  );
}
