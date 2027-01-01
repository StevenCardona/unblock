import { useQueryClient } from '@tanstack/react-query';

import { saveLocaleCookie } from '@/i18n/localeCookie';
import { clearPendingEmail } from '@/modules/auth/utils/pendingEmailStorage';
import { meQueryOptions } from '@/modules/profile/hooks/meQueryOptions';
import { httpClient } from '@/shared/api/httpClient';
import { routes } from '@/shared/constants/routes';

/** Last step of every sign-in: takes the language of the profile and opens the app. */
export function useEnterApp(): () => Promise<void> {
  const queryClient = useQueryClient();

  return async () => {
    let destination = routes.map();

    clearPendingEmail();

    try {
      const me = await queryClient.query(meQueryOptions(httpClient));
      saveLocaleCookie(me.profile.uiLanguage);

      if (!me.profile.onboardingCompleted) {
        destination = routes.onboarding();
      }
    } catch {
      // The session is open: the app itself shows what is wrong, for example a blocked account
    }

    // A full page load, so no screen of the visitor stays in memory
    window.location.assign(destination);
  };
}
