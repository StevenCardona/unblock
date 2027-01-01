import { useMutation } from '@tanstack/react-query';

import { sendVerificationCode } from '@/modules/auth/apis/authApi';

export function useSendVerificationCode() {
  return useMutation({ mutationFn: sendVerificationCode });
}
