import type { Metadata } from 'next';

import { VerifyEmailScreen } from '@/modules/auth/screens/VerifyEmailScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'auth.verifyEmail.metaTitle', indexable: false });
}

export default function VerifyEmailPage() {
  return <VerifyEmailScreen />;
}
