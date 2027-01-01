import { dehydrate, HydrationBoundary } from '@tanstack/react-query';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';

import { worldQueryOptions } from '@/modules/map/hooks/worldQueryOptions';
import { WorldScreen } from '@/modules/map/screens/WorldScreen';
import { ApiError } from '@/shared/api/ApiError';
import { getQueryClient } from '@/shared/api/getQueryClient';
import { serverApi } from '@/shared/api/serverApi';
import { buildMetadata } from '@/shared/seo/buildMetadata';

type WorldPageProps = PageProps<'/map/worlds/[worldKey]'>;

export async function generateMetadata({ params }: WorldPageProps): Promise<Metadata> {
  const { worldKey } = await params;

  try {
    // Next.js joins this request with the one of the page
    const world = await getQueryClient().query(worldQueryOptions(serverApi, worldKey));

    return await buildMetadata({
      titleKey: 'map.world.metaTitle',
      titleValues: { world: world.name },
      indexable: false,
    });
  } catch {
    // The page shows what went wrong
    return buildMetadata({ titleKey: 'map.metaTitle', indexable: false });
  }
}

export default async function WorldPage({ params }: WorldPageProps) {
  const { worldKey } = await params;
  const queryClient = getQueryClient();

  try {
    await queryClient.query(worldQueryOptions(serverApi, worldKey));
  } catch (error) {
    if (error instanceof ApiError && error.status === 404) {
      notFound();
    }

    throw error;
  }

  return (
    <HydrationBoundary state={dehydrate(queryClient)}>
      <WorldScreen worldKey={worldKey} />
    </HydrationBoundary>
  );
}
