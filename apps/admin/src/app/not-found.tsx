import type { Metadata } from 'next';

import { NotFoundState } from '@/shared/components/NotFoundState';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata('common.notFound.title');
}

export default function NotFound() {
  return (
    <main>
      <NotFoundState />
    </main>
  );
}
