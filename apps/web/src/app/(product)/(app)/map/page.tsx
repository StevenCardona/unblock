import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { avatarQueryOptions } from '@/modules/avatar/hooks/avatarQueryOptions';
import { seasonMapQueryOptions } from '@/modules/map/hooks/seasonMapQueryOptions';
import { MapScreen } from '@/modules/map/screens/MapScreen';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'map.metaTitle', indexable: false });
}

export default async function MapPage() {
  const queryClient = getQueryClient();
  await Promise.all([
    queryClient.query(seasonMapQueryOptions(serverApi)),
    queryClient.query(avatarQueryOptions(serverApi)),
  ]);

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <MapScreen />
    </HydrationBoundary>
  );
}
