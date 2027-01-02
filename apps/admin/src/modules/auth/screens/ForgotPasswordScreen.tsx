'use client';

import { useTranslations } from 'next-intl';
import { useState } from 'react';

import { AuthCard } from '@/modules/auth/components/AuthCard';
import { CodeForm } from '@/modules/auth/components/CodeForm';
import { NewPasswordForm } from '@/modules/auth/components/ForgotPassword/NewPasswordForm';
import { PasswordChanged } from '@/modules/auth/components/ForgotPassword/PasswordChanged';
import { RecoveryEmailForm } from '@/modules/auth/components/ForgotPassword/RecoveryEmailForm';
import { StepDots } from '@/modules/auth/components/StepDots';
import { useRequestPasswordReset } from '@/modules/auth/hooks/useRequestPasswordReset';
import { useResetPassword } from '@/modules/auth/hooks/useResetPassword';
import { ApiError } from '@/shared/api/ApiError';
import { Alert } from '@/shared/components/Alert';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type Step = 'email' | 'code' | 'password' | 'done';

const stepNumbers = { email: 1, code: 2, password: 3 };

/** The API checks the code together with the new password, so these errors send the person back to the code. */
const codeErrors = ['INVALID_OTP', 'OTP_EXPIRED', 'TOO_MANY_ATTEMPTS'];

/** Email, code and new password, in one address. New team members create theirs here too (KB 11 §1). */
export function ForgotPasswordScreen() {
  const translate = useTranslations('auth.forgotPassword');
  const getErrorMessage = useApiErrorMessage();
  const [step, setStep] = useState<Step>('email');
  const [email, setEmail] = useState('');
  const [code, setCode] = useState('');
  const requestReset = useRequestPasswordReset();
  const resetPassword = useResetPassword();

  function sendCode(recoveryEmail: string): void {
    requestReset.mutate(recoveryEmail, {
      onSuccess: () => {
        setEmail(recoveryEmail);
        setStep('code');
      },
    });
  }

  function savePassword(password: string): void {
    resetPassword.mutate(
      { email, code, password },
      {
        onSuccess: () => {
          setStep('done');
        },
        onError: (error) => {
          if (error instanceof ApiError && codeErrors.includes(error.code)) {
            setStep('code');
          }
        },
      },
    );
  }

  if (step === 'done') {
    return <PasswordChanged />;
  }

  const resetError = resetPassword.isError ? getErrorMessage(resetPassword.error) : undefined;

  return (
    <AuthCard symbol={<StepDots current={stepNumbers[step]} total={3} />} title={translate(`${step}.title`)}>
      {step === 'email' && (
        <RecoveryEmailForm
          isPending={requestReset.isPending}
          errorMessage={requestReset.isError ? getErrorMessage(requestReset.error) : undefined}
          onSubmit={sendCode}
        />
      )}
      {step === 'code' && (
        <>
          <Alert tone="info">{translate('code.sent')}</Alert>
          <CodeForm
            submitLabel={translate('code.submit')}
            isPending={false}
            errorMessage={resetError}
            onSubmit={(writtenCode) => {
              setCode(writtenCode);
              resetPassword.reset();
              setStep('password');
            }}
            onResend={() => requestReset.mutateAsync(email)}
          />
        </>
      )}
      {step === 'password' && (
        <NewPasswordForm isPending={resetPassword.isPending} errorMessage={resetError} onSubmit={savePassword} />
      )}
    </AuthCard>
  );
}
