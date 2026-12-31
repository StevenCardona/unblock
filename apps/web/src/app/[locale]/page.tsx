import type { Metadata } from 'next';

import { getPublicLocale } from '@/i18n/getPublicLocale';
import { WelcomeClosing } from '@/modules/marketing/components/WelcomeClosing';
import { WelcomeFaq } from '@/modules/marketing/components/WelcomeFaq';
import { WelcomeHero } from '@/modules/marketing/components/WelcomeHero';
import { WelcomeHighlights } from '@/modules/marketing/components/WelcomeHighlights';
import { WelcomeHowItWorks } from '@/modules/marketing/components/WelcomeHowItWorks';
import { WelcomeStructuredData } from '@/modules/marketing/components/WelcomeStructuredData';
import { WelcomeWorlds } from '@/modules/marketing/components/WelcomeWorlds';
import { buildPublicMetadata } from '@/shared/seo/buildMetadata';

export async function generateMetadata(): Promise<Metadata> {
  return buildPublicMetadata({
    locale: await getPublicLocale(),
    titleKey: 'marketing.welcome.metaTitle',
    descriptionKey: 'marketing.welcome.metaDescription',
    path: '/',
  });
}

export default async function WelcomePage() {
  await getPublicLocale();

  return (
    <>
      <WelcomeHero />
      <WelcomeHighlights />
      <WelcomeHowItWorks />
      <WelcomeWorlds />
      <WelcomeFaq />
      <WelcomeClosing />
      <WelcomeStructuredData />
    </>
  );
}
