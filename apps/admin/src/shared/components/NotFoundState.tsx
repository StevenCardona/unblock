import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';

import { FullPageState } from './FullPageState';

export function NotFoundState() {
  const translate = useTranslations('common.notFound');

  return (
    <FullPageState
      symbol={
        <span className="bg-gradient-brand bg-clip-text font-display text-display font-bold text-transparent">404</span>
      }
      title={translate('title')}
      description={translate('description')}
      actions={
        <Link href={routes.home()} className={buttonVariants()}>
          {translate('goToHome')}
        </Link>
      }
    />
  );
}
