import { Plus } from 'lucide-react';
import { useTranslations } from 'next-intl';

const questions = ['price', 'programming', 'certificate', 'mobile', 'voice'] as const;

export function WelcomeFaq() {
  const translate = useTranslations('marketing.welcome.faq');

  return (
    <section className="mx-auto max-w-content px-4 pb-12 md:px-8 lg:pb-16">
      <h2 className="text-h1">{translate('title')}</h2>
      <div className="mt-6 divide-y divide-border rounded-lg border border-border bg-card">
        {questions.map((question, index) => (
          <details key={question} open={index === 0} className="group">
            <summary className="flex min-h-tap cursor-pointer list-none items-center justify-between gap-3 px-6 py-4 font-semibold [&::-webkit-details-marker]:hidden">
              {translate(`${question}.question`)}
              <Plus aria-hidden className="size-5 shrink-0 text-brand-text group-open:rotate-45" />
            </summary>
            <p className="max-w-reading px-6 pb-6 text-ink-soft">{translate(`${question}.answer`)}</p>
          </details>
        ))}
      </div>
    </section>
  );
}
