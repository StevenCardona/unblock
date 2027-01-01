'use client';

import { RefreshCw } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { codeResendSeconds } from '@/modules/auth/constants/codeRules';
import { useCountdown } from '@/modules/auth/hooks/useCountdown';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type ResendCodeProps = {
  onResend: () => Promise<void>;
};

/** Another code, a minute after the last one. */
export function ResendCode({ onResend }: ResendCodeProps) {
  const translate = useTranslations('auth.code');
  const getErrorMessage = useApiErrorMessage();
  const { secondsLeft, restart } = useCountdown(codeResendSeconds);
  const [status, setStatus] = useState('');

  async function resend(): Promise<void> {
    try {
      await onResend();
      restart();
      setStatus(translate('sent'));
    } catch (error) {
      setStatus(getErrorMessage(error));
    }
  }

  return (
    <div className="flex flex-col items-center text-center text-small text-ink-soft">
      <p role="status">{status}</p>
      {secondsLeft > 0 ? (
        <p className="flex min-h-tap items-center">{translate('resendIn', { seconds: secondsLeft })}</p>
      ) : (
        <Button variant="ghost" size="small" onClick={() => void resend()}>
          <RefreshCw aria-hidden className="size-4" />
          {translate('resend')}
        </Button>
      )}
    </div>
  );
}
