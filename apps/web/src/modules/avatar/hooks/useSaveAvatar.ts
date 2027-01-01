import { useMutation, useQueryClient } from '@tanstack/react-query';

import { saveAvatar } from '@/modules/avatar/apis/avatarApi';
import { httpClient } from '@/shared/api/httpClient';

import { avatarQueryOptions } from './avatarQueryOptions';

export function useSaveAvatar() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: saveAvatar,
    onSuccess: (avatar) => {
      queryClient.setQueryData(avatarQueryOptions(httpClient).queryKey, avatar);
    },
  });
}
