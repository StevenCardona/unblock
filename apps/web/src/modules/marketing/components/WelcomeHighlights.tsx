import { BookOpen, Briefcase, Flame, Mic, Sparkles, Target } from 'lucide-react';
import { useTranslations } from 'next-intl';

import { cn } from '@/lib/cn';

import { SectionHeading } from './SectionHeading';

const highlights = [
  { key: 'scenarios', Icon: Briefcase, colours: 'bg-brand-tint text-brand-text' },
  { key: 'levels', Icon: Target, colours: 'bg-gems-tint text-gems-text' },
  { key: 'personal', Icon: Sparkles, colours: 'bg-success-tint text-success-text' },
  { key: 'game', Icon: Flame, colours: 'bg-streak-tint text-streak-text' },
  { key: 'speaking', Icon: Mic, colours: 'bg-brand-tint text-brand-text' },
  { key: 'theory', Icon: BookOpen, colours: 'bg-warning-tint text-warning-text' },
] as const;

export function WelcomeHighlights() {
  const translate = useTranslations('marketing.welcome.highlights');

  return (
    <section className="mx-auto max-w-content px-4 py-12 md:px-8 lg:py-16">
      <SectionHeading eyebrow={translate('eyebrow')} title={translate('title')} />
      <ul className="mt-8 grid gap-x-4 gap-y-8 sm:grid-cols-2 lg:grid-cols-3">
        {highlights.map(({ key, Icon, colours }) => (
          <li key={key} className="flex flex-col gap-3">
            <Icon aria-hidden className={cn('size-11 rounded-md p-3', colours)} />
            <h3 className="text-h3">{translate(`${key}.title`)}</h3>
            <p className="text-ink-soft">{translate(`${key}.description`)}</p>
          </li>
        ))}
      </ul>
    </section>
  );
}
