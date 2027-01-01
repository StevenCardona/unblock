import { useSuspenseQuery } from '@tanstack/react-query';
import type { Me } from '@unblock/contracts/profile/me';

import { httpClient } from '@/shared/api/httpClient';

import { meQueryOptions } from './meQueryOptions';

/** Who is signed in and where they are in the journey. Only for screens behind `SessionGate`, which loads it. */
export function useMe(): Me {
  return useSuspenseQuery(meQueryOptions(httpClient)).data;
}
