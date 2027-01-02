import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';
import { AuthCard } from '@/modules/auth/components/AuthCard';
import { openPanel } from '@/modules/auth/utils/openPanel';
import { Alert } from '@/shared/components/Alert';

type RecoveryCodesStepProps = {
  recoveryCodes: string[];
};

/** The only time they are shown: the API stores them encrypted. */
export function RecoveryCodesStep({ recoveryCodes }: RecoveryCodesStepProps) {
  const translate = useTranslations('auth.recoveryCodes');

  return (
    <AuthCard title={translate('title')}>
      <Alert tone="warning">{translate('description')}</Alert>
      <ul className="grid grid-cols-2 gap-2 rounded-md bg-sunken p-4">
        {recoveryCodes.map((code) => (
          <li key={code}>
            <code className="font-bold">{code}</code>
          </li>
        ))}
      </ul>
      <Button size="large" onClick={openPanel}>
        {translate('confirm')}
      </Button>
    </AuthCard>
  );
}
