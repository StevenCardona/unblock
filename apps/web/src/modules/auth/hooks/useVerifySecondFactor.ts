import { useMutation } from '@tanstack/react-query';

import { verifySecondFactor } from '@/modules/auth/apis/authApi';

import { useEnterApp } from './useEnterApp';

export function useVerifySecondFactor() {
  const enterApp = useEnterApp();

  return useMutation({ mutationFn: verifySecondFactor, onSuccess: enterApp });
}
