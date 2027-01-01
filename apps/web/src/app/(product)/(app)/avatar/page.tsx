import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';

import { avatarQueryOptions } from '@/modules/avatar/hooks/avatarQueryOptions';
import { AvatarScreen } from '@/modules/avatar/screens/AvatarScreen';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'avatar.metaTitle', indexable: false });
}

export default async function AvatarPage() {
  const queryClient = getQueryClient();
  await queryClient.query(avatarQueryOptions(serverApi));

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <AvatarScreen />
    </HydrationBoundary>
  );
}
