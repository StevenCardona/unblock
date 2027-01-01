import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { readSession } from '@/modules/auth/utils/readSession';
import { meQueryOptions } from '@/modules/profile/hooks/meQueryOptions';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { routes } from '@/shared/constants/routes';

import { BlockedAccount } from './BlockedAccount';

type SessionGateProps = {
  /** What these pages are for; who is on the other side is sent there */
  onboarding: 'completed' | 'pending';
  children: ReactNode;
};

/** Lets only signed-in learners through, and leaves who they are ready for `useMe`. */
export async function SessionGate({ onboarding, children }: SessionGateProps) {
  const session = await readSession();

  if (session.status === 'guest') {
    redirect(routes.signIn());
  }
  if (session.status === 'blocked') {
    return <BlockedAccount />;
  }

  const { onboardingCompleted } = session.me.profile;
  if (onboarding === 'completed' && !onboardingCompleted) {
    redirect(routes.onboarding());
  }
  if (onboarding === 'pending' && onboardingCompleted) {
    redirect(routes.map());
  }

  const queryClient = getQueryClient();
  queryClient.setQueryData(meQueryOptions(serverApi).queryKey, session.me);

  return <HydrationBoundary state={dehydrate(queryClient)}>{children}</HydrationBoundary>;
}
