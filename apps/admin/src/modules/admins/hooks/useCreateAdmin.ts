import { useMutation, useQueryClient } from '@tanstack/react-query';

import { createAdmin } from '@/modules/admins/apis/adminsApi';
import { httpClient } from '@/shared/api/httpClient';

import { adminsQueryOptions } from './adminsQueryOptions';

export function useCreateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: createAdmin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminsQueryOptions(httpClient).queryKey }),
  });
}
