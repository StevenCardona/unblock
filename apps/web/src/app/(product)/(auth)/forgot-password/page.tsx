import type { Metadata } from 'next';

import { ForgotPasswordScreen } from '@/modules/auth/screens/ForgotPasswordScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata({ titleKey: 'auth.forgotPassword.metaTitle', indexable: false });
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
