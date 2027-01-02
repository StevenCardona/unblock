import { useSuspenseQuery } from '@tanstack/react-query';
import type { AdminAccount } from '@unblock/contracts/admin/admin-account';

import { httpClient } from '@/shared/api/httpClient';

import { adminsQueryOptions } from './adminsQueryOptions';

/** Everyone with an account in the panel. The page loads it first. */
export function useAdmins(): AdminAccount[] {
  return useSuspenseQuery(adminsQueryOptions(httpClient)).data;
}
