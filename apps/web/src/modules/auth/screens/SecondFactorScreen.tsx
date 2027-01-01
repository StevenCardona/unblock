'use client';

import { ShieldCheck } from 'lucide-react';
import Link from 'next/link';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AuthCard } from '@/modules/auth/components/AuthCard';
import { CodeForm } from '@/modules/auth/components/CodeForm';
import { IconBadge } from '@/modules/auth/components/IconBadge';
import { usePendingEmail } from '@/modules/auth/hooks/usePendingEmail';
import { useSendSecondFactorCode } from '@/modules/auth/hooks/useSendSecondFactorCode';
import { useVerifySecondFactor } from '@/modules/auth/hooks/useVerifySecondFactor';
import { routes } from '@/shared/constants/routes';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

/** The code that every sign-in with a password asks for, except on a remembered device (KB 02 §3). */
export function SecondFactorScreen() {
  const translate = useTranslations('auth.secondFactor');
  const getErrorMessage = useApiErrorMessage();
  const email = usePendingEmail(routes.signIn());
  const [trustDevice, setTrustDevice] = useState(false);
  const verifyCode = useVerifySecondFactor();
  const sendCode = useSendSecondFactorCode();

  return (
    <AuthCard symbol={<IconBadge Icon={ShieldCheck} />} title={translate('title')} isCentered>
      <p className="text-ink-soft">
        {translate.rich('description', {
          email,
          strong: (address) => <strong className="wrap-anywhere text-ink">{address}</strong>,
        })}
      </p>
      <CodeForm
        submitLabel={translate('submit')}
        isPending={verifyCode.isPending}
        errorMessage={verifyCode.isError ? getErrorMessage(verifyCode.error) : undefined}
        onSubmit={(code) => {
          verifyCode.mutate({ code, trustDevice });
        }}
        onResend={() => sendCode.mutateAsync()}
      >
        <label className="flex min-h-tap cursor-pointer items-center gap-3 text-small">
          <input
            type="checkbox"
            checked={trustDevice}
            className="size-5.5 accent-brand"
            onChange={(event) => {
              setTrustDevice(event.target.checked);
            }}
          />
          {translate('trustDevice')}
        </label>
      </CodeForm>
      <Link
        href={routes.signIn()}
        className="inline-flex min-h-tap items-center justify-center text-small font-semibold text-brand-text underline"
      >
        {translate('back')}
      </Link>
    </AuthCard>
  );
}
