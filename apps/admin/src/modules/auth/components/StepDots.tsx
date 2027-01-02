import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';

type StepDotsProps = {
  /** From 1 */
  current: number;
  total: number;
};

export function StepDots({ current, total }: StepDotsProps) {
  const translate = useTranslations('auth');

  return (
    <div role="img" aria-label={translate('step', { current, total })} className="flex gap-1.5">
      {Array.from({ length: total }, (_dot, index) => (
        <span
          key={index}
          className={cn(
            'h-2 w-2 rounded-pill bg-border',
            index < current && 'bg-brand',
            index === current - 1 && 'w-6',
          )}
        />
      ))}
    </div>
  );
}
