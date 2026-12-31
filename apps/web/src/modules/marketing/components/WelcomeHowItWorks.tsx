import { useTranslations } from 'next-intl';

import { SectionHeading } from './SectionHeading';
import { SkillRadarExample } from './SkillRadarExample';

const steps = ['tellUs', 'placement', 'play'] as const;

export function WelcomeHowItWorks() {
  const translate = useTranslations('marketing.welcome.howItWorks');

  return (
    <section className="border-y border-border bg-card">
      <div className="mx-auto grid max-w-content items-center gap-12 px-4 py-12 md:px-8 lg:grid-cols-2 lg:py-16">
        <div>
          <SectionHeading eyebrow={translate('eyebrow')} title={translate('title')} />
          <ol className="mt-8 flex flex-col gap-8">
            {steps.map((step, index) => (
              <li key={step} className="flex gap-4">
                <span
                  aria-hidden
                  className="flex size-11 shrink-0 items-center justify-center rounded-md bg-night font-display text-exercise font-bold text-xp-bright"
                >
                  {index + 1}
                </span>
                <div>
                  <h3 className="text-h3">{translate(`${step}.title`)}</h3>
                  <p className="text-ink-soft">{translate(`${step}.description`)}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        <SkillRadarExample label={translate('radarLabel')} caption={translate('radarCaption')} />
      </div>
    </section>
  );
}
