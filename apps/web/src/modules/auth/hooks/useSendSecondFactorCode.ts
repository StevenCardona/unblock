import { useMutation } from '@tanstack/react-query';

import { sendSecondFactorCode } from '@/modules/auth/apis/authApi';

export function useSendSecondFactorCode() {
  return useMutation({ mutationFn: sendSecondFactorCode });
}
