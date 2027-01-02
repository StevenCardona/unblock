import { useSuspenseQuery } from '@tanstack/react-query';
import type { AdminMe } from '@unblock/contracts/admin/admin-account';

import { httpClient } from '@/shared/api/httpClient';

import { adminMeQueryOptions } from './adminMeQueryOptions';

/** Who is using the panel. Only for screens behind `SessionGate`, which loads it. */
export function useAdminMe(): AdminMe {
  return useSuspenseQuery(adminMeQueryOptions(httpClient)).data;
}
