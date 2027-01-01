import { Suspense } from 'react';

import { SessionGate } from '@/modules/auth/components/SessionGate';

export default function OnboardingLayout({ children }: LayoutProps<'/onboarding'>) {
  return (
    // Nothing while it waits: the answer may be another page
    <Suspense>
      <SessionGate onboarding="pending">{children}</SessionGate>
    </Suspense>
  );
}
