import { Suspense, type ReactNode } from 'react';

import { SessionGate } from '@/modules/auth/components/SessionGate';
import { UserMenu } from '@/modules/auth/components/UserMenu';
import { InstallPrompt } from '@/modules/notifications/components/InstallPrompt';
import { AppShell } from '@/shared/layout/AppShell/AppShell';

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <Suspense fallback={<AppShell>{null}</AppShell>}>
      <SessionGate onboarding="completed">
        <AppShell topBarEnd={<UserMenu />}>
          <InstallPrompt />
          {children}
        </AppShell>
      </SessionGate>
    </Suspense>
  );
}
