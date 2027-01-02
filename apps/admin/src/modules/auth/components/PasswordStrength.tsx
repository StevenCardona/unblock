import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';
import { passwordMinLength } from '@/modules/auth/schemas/accountFields';
import { measurePasswordStrength } from '@/modules/auth/utils/measurePasswordStrength';

const levels = [
  { nameKey: undefined, colour: '' },
  { nameKey: 'weak', colour: 'bg-danger' },
  { nameKey: 'fair', colour: 'bg-warning' },
  { nameKey: 'good', colour: 'bg-success' },
  { nameKey: 'strong', colour: 'bg-xp-deep' },
] as const;

type PasswordStrengthProps = {
  password: string;
};

export function PasswordStrength({ password }: PasswordStrengthProps) {
  const translate = useTranslations('auth.passwordStrength');
  const strength = measurePasswordStrength(password);
  const { nameKey, colour } = levels[strength];

  return (
    <div>
      <div aria-hidden className="grid grid-cols-4 gap-1">
        {levels.slice(1).map((level, index) => (
          <span key={level.nameKey} className={cn('h-1.5 rounded-pill bg-border', index < strength && colour)} />
        ))}
      </div>
      <p aria-live="polite" className="mt-1.5 text-small text-ink-soft">
        {nameKey === undefined ? translate('minLength', { count: passwordMinLength }) : translate(nameKey)}
      </p>
    </div>
  );
}
