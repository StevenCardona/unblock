import { useTranslations } from 'next-intl';

type OnboardingProgressProps = {
  /** From 1 */
  current: number;
  total: number;
};

export function OnboardingProgress({ current, total }: OnboardingProgressProps) {
  const translate = useTranslations('onboarding');
  const percentage = Math.round((current / total) * 100);

  return (
    <div
      role="progressbar"
      aria-label={translate('progress', { current, total })}
      aria-valuenow={current}
      aria-valuemin={1}
      aria-valuemax={total}
      className="h-3 flex-1 overflow-hidden rounded-pill bg-sunken"
    >
      <div
        className="h-full rounded-pill bg-brand transition-[width] duration-(--duration-slow)"
        style={{ width: `${percentage.toString()}%` }}
      />
    </div>
  );
}
