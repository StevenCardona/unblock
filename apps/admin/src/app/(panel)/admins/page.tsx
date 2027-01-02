import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { adminsQueryOptions } from '@/modules/admins/hooks/adminsQueryOptions';
import { AdminsScreen } from '@/modules/admins/screens/AdminsScreen';
import { SectionGate } from '@/modules/auth/components/SectionGate';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata('admins.metaTitle');
}

export default function AdminsPage() {
  return (
    <SectionGate section="admins">
      <LoadedAdminsScreen />
    </SectionGate>
  );
}

async function LoadedAdminsScreen() {
  const queryClient = getQueryClient();
  await queryClient.query(adminsQueryOptions(serverApi));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AdminsScreen />
    </HydrationBoundary>
  );
}
