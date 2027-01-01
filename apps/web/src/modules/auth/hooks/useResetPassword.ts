import { useMutation } from '@tanstack/react-query';

import { resetPassword } from '@/modules/auth/apis/authApi';

export function useResetPassword() {
  return useMutation({ mutationFn: resetPassword });
}
