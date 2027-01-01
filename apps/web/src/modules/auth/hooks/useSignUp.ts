import { useMutation } from '@tanstack/react-query';
import { useRouter } from 'next/navigation';

import { signUp } from '@/modules/auth/apis/authApi';
import { savePendingEmail } from '@/modules/auth/utils/pendingEmailStorage';
import { routes } from '@/shared/constants/routes';

export function useSignUp() {
  const router = useRouter();

  return useMutation({
    mutationFn: signUp,
    onSuccess: (_answer, { email }) => {
      savePendingEmail(email);
      router.push(routes.verifyEmail());
    },
  });
}
