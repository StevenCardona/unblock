import type { Metadata } from 'next';

import { SignUpScreen } from '@/modules/auth/screens/SignUpScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'auth.signUp.metaTitle', indexable: false, followLinks: true });
}

export default function SignUpPage() {
  return <SignUpScreen />;
}
