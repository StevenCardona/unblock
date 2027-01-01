import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { onboardingQueryOptions } from '@/modules/onboarding/hooks/onboardingQueryOptions';
import { OnboardingScreen } from '@/modules/onboarding/screens/OnboardingScreen';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'onboarding.metaTitle', indexable: false });
}

export default async function OnboardingPage() {
  const queryClient = getQueryClient();
  await queryClient.query(onboardingQueryOptions(serverApi));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <OnboardingScreen />
    </HydrationBoundary>
  );
}
