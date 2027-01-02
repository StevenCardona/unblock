import type { Metadata } from 'next';

import { ForgotPasswordScreen } from '@/modules/auth/screens/ForgotPasswordScreen';
import { buildMetadata } from '@/shared/seo/buildMetadata';

export function generateMetadata(): Promise<Metadata> {
  return buildMetadata('auth.forgotPassword.metaTitle');
}

export default function ForgotPasswordPage() {
  return <ForgotPasswordScreen />;
}
