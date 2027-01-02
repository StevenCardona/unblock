import { Suspense } from 'react';

import { SessionGate } from '@/modules/auth/components/SessionGate';
import { LoadingState } from '@/shared/components/LoadingState';

export default function PanelLayout({ children }: LayoutProps<'/'>) {
  return (
    <Suspense fallback={<LoadingState />}>
      <SessionGate>{children}</SessionGate>
    </Suspense>
  );
}
