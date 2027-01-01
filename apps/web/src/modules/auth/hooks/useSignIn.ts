import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { signIn } from '@/modules/auth/apis/authApi';
import { savePendingEmail } from '@/modules/auth/utils/pendingEmailStorage';
import { ApiError } from '@/shared/api/ApiError';
import { routes } from '@/shared/constants/routes';

import { useEnterApp } from './useEnterApp';

export function useSignIn() {
  const router = useRouter();
  const enterApp = useEnterApp();

  return useMutation({
    mutationFn: signIn,
    onSuccess: async (result, { email }) => {
      if (result === 'signed-in') {
        await enterApp();
        return;
      }

      savePendingEmail(email);
      router.push(routes.secondFactor());
    },
    onError: (error, { email }) => {
      // The account exists but its email was never confirmed: the API just sent the code again
      if (error instanceof ApiError && error.code === 'EMAIL_NOT_VERIFIED') {
        savePendingEmail(email);
        router.push(routes.verifyEmail());
      }
    },
  });
}
