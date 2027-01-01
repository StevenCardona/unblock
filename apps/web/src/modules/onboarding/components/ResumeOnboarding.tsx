import { ArrowRight } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

import { Button } from '@/components/ui/button';

import { OnboardingProgress } from './OnboardingProgress';

type ResumeOnboardingProps = {
  name: string;
  /** From 1 */
  current: number;
  total: number;
  onContinue: () => void;
};

/** For who left the questions halfway. */
export function ResumeOnboarding({ name, current, total, onContinue }: ResumeOnboardingProps) {
  const translate = useTranslations('onboarding.resume');

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-5 px-4 py-8 text-center">
      <Image
        src="/guides/01-maya.svg"
        loading="eager"
        alt="Maya"
        width={160}
        height={160}
        className="size-40 rounded-pill bg-brand-tint"
      />
      <h1 className="text-h1">{translate('title', { name })}</h1>
      <p className="text-h3 font-normal text-ink-soft">{translate('description', { current, total })}</p>
      <div className="flex w-70">
        <OnboardingProgress current={current} total={total} />
      </div>
      <Button size="large" onClick={onContinue}>
        {translate('continue')}
        <ArrowRight aria-hidden className="size-5" />
      </Button>
    </main>
  );
}
