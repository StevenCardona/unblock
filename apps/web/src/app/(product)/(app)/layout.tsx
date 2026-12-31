import type { ReactNode } from 'react';

import { InstallPrompt } from '@/modules/notifications/components/InstallPrompt';
import { AppShell } from '@/shared/layout/AppShell/AppShell';

type AppLayoutProps = {
  children: ReactNode;
};

export default function AppLayout({ children }: AppLayoutProps) {
  return (
    <AppShell>
      <InstallPrompt />
      {children}
    </AppShell>
  );
}
