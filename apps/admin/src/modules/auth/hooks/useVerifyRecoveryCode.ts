import { useMutation } from '@tanstack/react-query';

import { verifyRecoveryCode } from '@/modules/auth/apis/authApi';

export function useVerifyRecoveryCode() {
  return useMutation({ mutationFn: verifyRecoveryCode });
}
