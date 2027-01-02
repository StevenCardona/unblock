import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import { auditLogQuerySchema, type AuditLogQuery } from '@unblock/contracts/admin/audit-entry';
import type { Metadata } from 'next';

import { adminsQueryOptions } from '@/modules/admins/hooks/adminsQueryOptions';
import { auditLogQueryOptions } from '@/modules/audit/hooks/auditLogQueryOptions';
import { AuditLogScreen } from '@/modules/audit/screens/AuditLogScreen';
import { SectionGate } from '@/modules/auth/components/SectionGate';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata('audit.metaTitle');
}

export default async function AuditLogPage({ searchParams }: PageProps<'/audit'>) {
  const query = auditLogQuerySchema.safeParse(await searchParams);

  return (
    <SectionGate section="audit">
      {/* An address written by hand with a wrong filter shows the whole log */}
      <LoadedAuditLogScreen query={query.data ?? auditLogQuerySchema.parse({})} />
    </SectionGate>
  );
}

type LoadedAuditLogScreenProps = {
  query: AuditLogQuery;
};

async function LoadedAuditLogScreen({ query }: LoadedAuditLogScreenProps) {
  const queryClient = getQueryClient();
  await Promise.all([
    queryClient.query(adminsQueryOptions(serverApi)),
    queryClient.query(auditLogQueryOptions(serverApi, query)),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AuditLogScreen query={query} />
    </HydrationBoundary>
  );
}
