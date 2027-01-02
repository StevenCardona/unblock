import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { readSession } from '@/modules/auth/utils/readSession';
import { routes } from '@/shared/constants/routes';

type GuestGateProps = {
  children: ReactNode;
};

/** The sign-in screens are only for people without a session. */
export async function GuestGate({ children }: GuestGateProps) {
  if (await readSession()) {
    redirect(routes.home());
  }

  return children;
}
