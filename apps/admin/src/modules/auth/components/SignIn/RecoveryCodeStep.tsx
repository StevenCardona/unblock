import { useTranslations } from 'next-intl';
import { useState, type SubmitEvent } from 'react';

import { Button } from '@/components/ui/button';
import { AuthCard } from '@/modules/auth/components/AuthCard';
import { TextField } from '@/modules/auth/components/TextField';
import { useVerifyRecoveryCode } from '@/modules/auth/hooks/useVerifyRecoveryCode';
import { openPanel } from '@/modules/auth/utils/openPanel';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type RecoveryCodeStepProps = {
  onUseApp: () => void;
};

/** For who no longer has the phone with the app. */
export function RecoveryCodeStep({ onUseApp }: RecoveryCodeStepProps) {
  const translate = useTranslations('auth.recovery');
  const getErrorMessage = useApiErrorMessage();
  const verifyCode = useVerifyRecoveryCode();
  const [code, setCode] = useState('');
  const [isMissing, setIsMissing] = useState(false);
  const verifyError = verifyCode.isError ? getErrorMessage(verifyCode.error) : undefined;

  function submitCode(event: SubmitEvent): void {
    event.preventDefault();
    const writtenCode = code.trim();
    setIsMissing(writtenCode === '');

    if (writtenCode !== '') {
      verifyCode.mutate(writtenCode, { onSuccess: openPanel });
    }
  }

  return (
    <AuthCard title={translate('title')}>
      <p className="text-ink-soft">{translate('description')}</p>
      <form method="post" noValidate onSubmit={submitCode} className="flex flex-col gap-4">
        <TextField
          name="recoveryCode"
          label={translate('label')}
          autoComplete="off"
          value={code}
          error={isMissing ? translate('required') : verifyError}
          onChange={(event) => {
            setCode(event.target.value);
          }}
        />
        <Button type="submit" size="large" disabled={verifyCode.isPending}>
          {translate('submit')}
        </Button>
      </form>
      <Button variant="ghost" size="small" onClick={onUseApp}>
        {translate('useApp')}
      </Button>
    </AuthCard>
  );
}
