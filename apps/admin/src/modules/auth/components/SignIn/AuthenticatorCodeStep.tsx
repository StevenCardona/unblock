import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { AuthCard } from '@/modules/auth/components/AuthCard';
import { CodeForm } from '@/modules/auth/components/CodeForm';
import { useVerifyAuthenticatorCode } from '@/modules/auth/hooks/useVerifyAuthenticatorCode';
import { openPanel } from '@/modules/auth/utils/openPanel';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type AuthenticatorCodeStepProps = {
  onUseRecoveryCode: () => void;
  onStartAgain: () => void;
};

export function AuthenticatorCodeStep({ onUseRecoveryCode, onStartAgain }: AuthenticatorCodeStepProps) {
  const translate = useTranslations('auth.authenticator');
  const getErrorMessage = useApiErrorMessage();
  const verifyCode = useVerifyAuthenticatorCode();

  return (
    <AuthCard title={translate('title')}>
      <CodeForm
        submitLabel={translate('submit')}
        isPending={verifyCode.isPending}
        errorMessage={verifyCode.isError ? getErrorMessage(verifyCode.error) : undefined}
        onSubmit={(code) => {
          verifyCode.mutate(code, { onSuccess: openPanel });
        }}
      />
      <div className="flex flex-col items-center">
        <Button variant="ghost" size="small" onClick={onUseRecoveryCode}>
          {translate('useRecoveryCode')}
        </Button>
        <Button variant="ghost" size="small" onClick={onStartAgain}>
          {translate('startAgain')}
        </Button>
      </div>
    </AuthCard>
  );
}
