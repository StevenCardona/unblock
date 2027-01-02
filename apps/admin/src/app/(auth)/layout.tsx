import { Suspense } from 'react';

import { GuestGate } from '@/modules/auth/components/GuestGate';

export default function AuthLayout({ children }: LayoutProps<'/'>) {
  return (
    // Nothing while it waits: the answer may be another page
    <Suspense>
      <GuestGate>{children}</GuestGate>
    </Suspense>
  );
}
