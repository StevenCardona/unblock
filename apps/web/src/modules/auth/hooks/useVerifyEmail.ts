import { useMutation } from '@tanstack/react-query';

import { verifyEmail } from '@/modules/auth/apis/authApi';

import { useEnterApp } from './useEnterApp';

export function useVerifyEmail() {
  const enterApp = useEnterApp();

  return useMutation({ mutationFn: verifyEmail, onSuccess: enterApp });
}
