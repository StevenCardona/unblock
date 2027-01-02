import { useMutation } from '@tanstack/react-query';

import { requestPasswordReset } from '@/modules/auth/apis/authApi';

export function useRequestPasswordReset() {
  return useMutation({ mutationFn: requestPasswordReset });
}
