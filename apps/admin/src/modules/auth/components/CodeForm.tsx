'use client';

import { useTranslations } from 'next-intl';
import { useState, type SubmitEvent } from 'react';

import { Button } from '@/components/ui/button';
import { codeLength } from '@/modules/auth/constants/codeRules';
import { Alert } from '@/shared/components/Alert';

import { CodeInput } from './CodeInput';
import { ResendCode } from './ResendCode';

type CodeFormProps = {
  submitLabel: string;
  isPending: boolean;
  /** Why the last code did not work */
  errorMessage: string | undefined;
  onSubmit: (code: string) => void;
  /** Asks for another code; only the ones that arrive by email */
  onResend?: () => Promise<void>;
};

/** A 6-digit code, from the authenticator app or from an email. */
export function CodeForm({ submitLabel, isPending, errorMessage, onSubmit, onResend }: CodeFormProps) {
  const translate = useTranslations('auth.code');
  const [code, setCode] = useState('');
  const [isIncomplete, setIsIncomplete] = useState(false);
  const shownError = isIncomplete ? translate('incomplete', { count: codeLength }) : errorMessage;

  function submitCode(event: SubmitEvent): void {
    event.preventDefault();
    const isComplete = code.length === codeLength;
    setIsIncomplete(!isComplete);

    if (isComplete) {
      onSubmit(code);
    }
  }

  return (
    <>
      <form method="post" noValidate onSubmit={submitCode} className="flex flex-col gap-4">
        <CodeInput
          value={code}
          onCodeChange={setCode}
          hasError={shownError !== undefined}
          aria-label={translate('label', { count: codeLength })}
        />
        {shownError !== undefined && <Alert tone="danger">{shownError}</Alert>}
        <Button type="submit" size="large" disabled={isPending}>
          {submitLabel}
        </Button>
      </form>
      {onResend !== undefined && (
        <ResendCode
          onResend={async () => {
            await onResend();
            setCode('');
          }}
        />
      )}
    </>
  );
}
