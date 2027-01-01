import type { Route } from 'next';
import { useRouter } from 'next/navigation';
import { useEffect, useSyncExternalStore } from 'react';

import { readPendingEmail } from '@/modules/auth/utils/pendingEmailStorage';

/** The email that waits for a code. Without one there is nothing to confirm, so it opens `fallbackRoute`. */
export function usePendingEmail(fallbackRoute: Route): string {
  const router = useRouter();
  // `undefined` on the server and in the first paint, which do not know it yet
  const pendingEmail = useSyncExternalStore(subscribeToNothing, readPendingEmail, () => undefined);

  useEffect(() => {
    if (pendingEmail === null) {
      router.replace(fallbackRoute);
    }
  }, [pendingEmail, fallbackRoute, router]);

  return pendingEmail ?? '';
}

/** The value does not change while the screen is open. */
function subscribeToNothing(): () => void {
  return () => undefined;
}
