import Image from 'next/image';
import { useTranslations } from 'next-intl';
import { useEffect, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';

type OnboardingDoneProps = {
  name: string;
};

export function OnboardingDone({ name }: OnboardingDoneProps) {
  const translate = useTranslations('onboarding.done');
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <main className="flex min-h-dvh flex-col items-center justify-center gap-6 bg-gradient-hero px-4 py-8 text-center text-night-text">
      <h1 ref={headingRef} tabIndex={-1} className="text-h1 text-white focus-visible:shadow-none">
        {translate('title', { name })}
      </h1>
      <p className="text-h3 font-normal">{translate('description')}</p>
      <div className="flex max-w-105 items-center gap-4 rounded-lg border border-white/10 bg-night-raised p-5 text-left">
        <Image
          src="/guides/01-maya.svg"
          loading="eager"
          alt="Maya"
          width={64}
          height={64}
          className="size-16 rounded-pill bg-brand-tint"
        />
        <p className="text-small">{translate('guide')}</p>
      </div>
      <Button
        variant="success"
        size="large"
        onClick={() => {
          // A full page load, so the app reads the learner again
          window.location.assign(routes.map());
        }}
      >
        {translate('goToMap')}
      </Button>
    </main>
  );
}
