'use client';

import { useState } from 'react';

import type { AuthenticatorSetUp } from '@/modules/auth/apis/authApi';
import { AuthenticatorCodeStep } from '@/modules/auth/components/SignIn/AuthenticatorCodeStep';
import { CredentialsStep } from '@/modules/auth/components/SignIn/CredentialsStep';
import { RecoveryCodesStep } from '@/modules/auth/components/SignIn/RecoveryCodesStep';
import { RecoveryCodeStep } from '@/modules/auth/components/SignIn/RecoveryCodeStep';
import { SetUpAuthenticatorStep } from '@/modules/auth/components/SignIn/SetUpAuthenticatorStep';
import { useSignIn } from '@/modules/auth/hooks/useSignIn';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type Step =
  | { name: 'credentials' }
  | { name: 'code' }
  | { name: 'recovery-code' }
  | { name: 'set-up'; authenticator: AuthenticatorSetUp }
  | { name: 'recovery-codes'; recoveryCodes: string[] };

/** Every step lives in one address: the key of the app is never stored, so a reload starts again. */
export function SignInScreen() {
  const [step, setStep] = useState<Step>({ name: 'credentials' });
  const getErrorMessage = useApiErrorMessage();
  const signIn = useSignIn();

  switch (step.name) {
    case 'credentials':
      return (
        <CredentialsStep
          isPending={signIn.isPending}
          errorMessage={signIn.isError ? getErrorMessage(signIn.error) : undefined}
          onSubmit={(credentials) => {
            signIn.mutate(credentials, {
              onSuccess: (result) => {
                setStep(
                  result.nextStep === 'code'
                    ? { name: 'code' }
                    : { name: 'set-up', authenticator: result.authenticator },
                );
              },
            });
          }}
        />
      );
    case 'code':
      return (
        <AuthenticatorCodeStep
          onUseRecoveryCode={() => {
            setStep({ name: 'recovery-code' });
          }}
          onStartAgain={() => {
            setStep({ name: 'credentials' });
          }}
        />
      );
    case 'recovery-code':
      return (
        <RecoveryCodeStep
          onUseApp={() => {
            setStep({ name: 'code' });
          }}
        />
      );
    case 'set-up':
      return (
        <SetUpAuthenticatorStep
          totpUri={step.authenticator.totpUri}
          onReady={() => {
            setStep({ name: 'recovery-codes', recoveryCodes: step.authenticator.recoveryCodes });
          }}
        />
      );
    case 'recovery-codes':
      return <RecoveryCodesStep recoveryCodes={step.recoveryCodes} />;
  }
}
