import type { Metadata } from 'next';

import { SignInScreen } from '@/modules/auth/screens/SignInScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'auth.signIn.metaTitle', indexable: false, followLinks: true });
}

export default function SignInPage() {
  return <SignInScreen />;
}
