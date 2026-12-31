import type { Metadata } from 'next';

import { OfflineState } from '@/shared/components/OfflineState';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'common.offline.metaTitle', indexable: false });
}

export default function OfflinePage() {
  return (
    <main>
      <OfflineState />
    </main>
  );
}
