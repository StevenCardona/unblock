import { Check, Flame, Sparkles } from 'lucide-react';
import Image from 'next/image';
import { useTranslations } from 'next-intl';

/** Drawing of the app for the hero, with invented progress. Screen readers skip it. */
export function WelcomePreview() {
  const translate = useTranslations('marketing.welcome.preview');

  return (
    <div aria-hidden className="relative h-115 text-ink max-sm:hidden">
      <div className="absolute top-[6%] left-[4%] w-4/5 rounded-xl bg-card p-6 shadow-modal motion-safe:animate-float">
        <div className="flex items-center justify-between">
          <span className="text-small font-bold text-brand-text">{translate('plan')}</span>
          <span className="inline-flex h-6 items-center gap-1 rounded-pill bg-streak-tint px-2.5 text-micro font-bold text-streak-text">
            <Flame className="size-3.5" />
            12
          </span>
        </div>
        <div className="mt-4 flex items-end gap-3">
          <Image src="/guides/02-tom.svg" alt="" width={72} height={72} className="rounded-pill" />
          <p className="rounded-lg rounded-bl-sm border-2 border-border px-4 py-3 text-small">
            <span className="block text-micro font-bold text-brand-text">{translate('guide')}</span>
            {translate('guideLine')}
          </p>
        </div>
        <p className="mt-4 flex items-center gap-3 rounded-md bg-success-tint p-3 text-small line-through">
          <Check className="size-7 rounded-pill bg-success-text p-1.5 text-white" />
          {translate('doneStage')}
        </p>
        <p className="mt-2 flex items-center gap-3 rounded-md border-2 border-brand p-3 text-small">
          <span className="size-7 rounded-pill border-2 border-border-strong" />
          {translate('nextReview')}
        </p>
      </div>
      <div className="absolute top-[72%] right-0 flex items-center gap-3 rounded-xl bg-card p-4 text-small font-bold shadow-modal [animation-delay:-1.5s] motion-safe:animate-float">
        <span className="flex size-12 items-center justify-center rounded-pill border-4 border-success-text font-display">
          78
        </span>
        {translate('feedback')}
      </div>
      <div className="absolute bottom-0 left-0 flex items-center gap-3 rounded-xl bg-card px-4 py-3 text-small font-bold shadow-modal [animation-delay:-3s] motion-safe:animate-float">
        <Sparkles className="size-10 rounded-md bg-success-tint p-2.5 text-success-text" />
        {translate('levelUp')}
      </div>
    </div>
  );
}
