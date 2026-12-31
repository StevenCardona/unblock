import { Map } from 'lucide-react';
import Link from 'next/link';
import { useLocale, useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';
import { buildPublicPath } from '@/shared/seo/buildPublicPath';

import { FullPageState } from './FullPageState';

export function NotFoundState() {
  const locale = useLocale();
  const translate = useTranslations('common.notFound');

  return (
    <FullPageState
      symbol={
        <span className="bg-gradient-brand bg-clip-text font-display text-display font-bold text-transparent">404</span>
      }
      title={translate('title')}
      description={translate('description')}
      actions={
        <>
          <Link href={routes.map()} className={buttonVariants()}>
            <Map aria-hidden className="size-5" />
            {translate('goToMap')}
          </Link>
          <Link href={buildPublicPath(locale, '/')} className={buttonVariants({ variant: 'ghost' })}>
            {translate('goToHome')}
          </Link>
        </>
      }
    />
  );
}
