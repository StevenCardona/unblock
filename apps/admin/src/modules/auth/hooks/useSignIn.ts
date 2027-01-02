import { useMutation } from '@tanstack/react-query';

import { signIn } from '@/modules/auth/apis/authApi';

export function useSignIn() {
  return useMutation({ mutationFn: signIn });
}
