import { useMutation, useQueryClient } from '@tanstack/react-query';

import { updateAdmin } from '@/modules/admins/apis/adminsApi';
import { httpClient } from '@/shared/api/httpClient';

import { adminsQueryOptions } from './adminsQueryOptions';

export function useUpdateAdmin() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: updateAdmin,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: adminsQueryOptions(httpClient).queryKey }),
  });
}
