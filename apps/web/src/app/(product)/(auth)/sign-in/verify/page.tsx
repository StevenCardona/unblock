import type { Metadata } from 'next';

import { SecondFactorScreen } from '@/modules/auth/screens/SecondFactorScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'auth.secondFactor.metaTitle', indexable: false });
}

export default function SecondFactorPage() {
  return <SecondFactorScreen />;
}
