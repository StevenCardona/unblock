import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';

export function WelcomeClosing() {
  const translate = useTranslations('marketing.welcome.closing');

  return (
    <section className="mx-auto max-w-content px-4 pb-12 md:px-8 lg:pb-16">
      <div className="flex flex-wrap items-center justify-between gap-6 rounded-lg bg-gradient-hero p-8 text-night-text lg:p-12">
        <div>
          <h2 className="text-h1 text-white">{translate('title')}</h2>
          <p className="mt-2">{translate('description')}</p>
        </div>
        <Link href={routes.signUp()} className={buttonVariants({ variant: 'success', size: 'large' })}>
          {translate('start')}
        </Link>
      </div>
    </section>
  );
}
