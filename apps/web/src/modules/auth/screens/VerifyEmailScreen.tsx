'use client';

import { Mail } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { AuthCard } from '@/modules/auth/components/AuthCard';
import { CodeForm } from '@/modules/auth/components/CodeForm';
import { IconBadge } from '@/modules/auth/components/IconBadge';
import { usePendingEmail } from '@/modules/auth/hooks/usePendingEmail';
import { useSendVerificationCode } from '@/modules/auth/hooks/useSendVerificationCode';
import { useVerifyEmail } from '@/modules/auth/hooks/useVerifyEmail';
import { Alert } from '@/shared/components/Alert';
import { routes } from '@/shared/constants/routes';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

export function VerifyEmailScreen() {
  const translate = useTranslations('auth.verifyEmail');
  const getErrorMessage = useApiErrorMessage();
  const email = usePendingEmail(routes.signUp());
  const verifyEmail = useVerifyEmail();
  const sendCode = useSendVerificationCode();

  return (
    <AuthCard symbol={<IconBadge Icon={Mail} />} title={translate('title')} isCentered>
      <p className="text-ink-soft">
        {translate.rich('description', {
          email,
          strong: (address) => <strong className="wrap-anywhere text-ink">{address}</strong>,
        })}
      </p>
      <CodeForm
        submitLabel={translate('submit')}
        isPending={verifyEmail.isPending}
        errorMessage={verifyEmail.isError ? getErrorMessage(verifyEmail.error) : undefined}
        onSubmit={(code) => {
          verifyEmail.mutate({ email, code });
        }}
        onResend={() => sendCode.mutateAsync(email)}
      />
      <Alert tone="info">
        {translate.rich('haveAccount', {
          link: (label) => (
            <Link href={routes.signIn()} className="font-semibold underline">
              {label}
            </Link>
          ),
        })}
      </Alert>
      <Link
        href={routes.signUp()}
        className="inline-flex min-h-tap items-center justify-center text-small font-semibold text-brand-text underline"
      >
        {translate('changeEmail')}
      </Link>
    </AuthCard>
  );
}
