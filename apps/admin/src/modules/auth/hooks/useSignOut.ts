import { useMutation } from '@tanstack/react-query';

import { signOut } from '@/modules/auth/apis/authApi';
import { routes } from '@/shared/constants/routes';

export function useSignOut() {
  return useMutation({
    mutationFn: signOut,
    onSuccess: () => {
      // A full page load, so nothing of the session stays in memory
      window.location.assign(routes.signIn());
    },
  });
}
