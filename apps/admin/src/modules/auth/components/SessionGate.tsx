import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';

import { adminMeQueryOptions } from '@/modules/auth/hooks/adminMeQueryOptions';
import { readSession } from '@/modules/auth/utils/readSession';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { routes } from '@/shared/constants/routes';
import { PanelShell } from '@/shared/layout/PanelShell/PanelShell';

import { SignedInAdmin } from './SignedInAdmin';

type SessionGateProps = {
  children: ReactNode;
};

/** Lets only the team through, inside the frame of the panel, and leaves who they are ready for `useAdminMe`. */
export async function SessionGate({ children }: SessionGateProps) {
  const admin = await readSession();

  if (!admin) {
    redirect(routes.signIn());
  }

  const queryClient = getQueryClient();
  queryClient.setQueryData(adminMeQueryOptions(serverApi).queryKey, admin);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <PanelShell role={admin.role} topBarEnd={<SignedInAdmin />}>
        {children}
      </PanelShell>
    </HydrationBoundary>
  );
}
