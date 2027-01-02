import { Copy } from 'lucide-react';
import { useTranslations } from 'next-intl';
import { QRCodeSVG } from 'qrcode.react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { AuthCard } from '@/modules/auth/components/AuthCard';
import { CodeForm } from '@/modules/auth/components/CodeForm';
import { useVerifyAuthenticatorCode } from '@/modules/auth/hooks/useVerifyAuthenticatorCode';
import { readAuthenticatorKey } from '@/modules/auth/utils/readAuthenticatorKey';
import { useApiErrorMessage } from '@/shared/hooks/useApiErrorMessage';

type SetUpAuthenticatorStepProps = {
  totpUri: string;
  onReady: () => void;
};

/** First sign-in: the app is mandatory to enter the panel (KB 11 §1). */
export function SetUpAuthenticatorStep({ totpUri, onReady }: SetUpAuthenticatorStepProps) {
  const translate = useTranslations('auth.setUp');
  const getErrorMessage = useApiErrorMessage();
  const verifyCode = useVerifyAuthenticatorCode();
  const [isCopied, setIsCopied] = useState(false);
  const key = readAuthenticatorKey(totpUri);

  async function copyKey(): Promise<void> {
    await navigator.clipboard.writeText(key.replaceAll(' ', ''));
    setIsCopied(true);
  }

  return (
    <AuthCard title={translate('title')}>
      <p className="text-ink-soft">{translate('description')}</p>
      <p>{translate('scan')}</p>
      <QRCodeSVG value={totpUri} title={translate('qr')} size={200} marginSize={4} className="self-center rounded-md" />
      <p>{translate.rich('typeKey', { strong: (text) => <strong>{text}</strong> })}</p>
      <div className="flex flex-col items-start gap-2 rounded-md bg-sunken p-4">
        <p className="text-small font-semibold">{translate('key')}</p>
        <code className="text-body font-bold wrap-anywhere">{key}</code>
        <div className="flex flex-wrap items-center gap-2">
          <Button variant="surface" size="small" onClick={() => void copyKey()}>
            <Copy aria-hidden className="size-4" />
            {translate('copy')}
          </Button>
          <a
            href={totpUri}
            className="inline-flex min-h-tap items-center px-2 text-small font-semibold text-brand-text underline"
          >
            {translate('openApp')}
          </a>
        </div>
        <p role="status" className="text-small text-success-text">
          {isCopied && translate('copied')}
        </p>
      </div>
      <p>{translate('writeCode')}</p>
      <CodeForm
        submitLabel={translate('submit')}
        isPending={verifyCode.isPending}
        errorMessage={verifyCode.isError ? getErrorMessage(verifyCode.error) : undefined}
        onSubmit={(code) => {
          verifyCode.mutate(code, { onSuccess: onReady });
        }}
      />
    </AuthCard>
  );
}
