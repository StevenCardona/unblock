import { useMutation } from '@tanstack/react-query';

import { verifyAuthenticatorCode } from '@/modules/auth/apis/authApi';

export function useVerifyAuthenticatorCode() {
  return useMutation({ mutationFn: verifyAuthenticatorCode });
}
