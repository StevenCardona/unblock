import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { routes } from '@/shared/constants/routes';

import { FullPageState } from './FullPageState';

/** A section that the role of the person does not include (KB 11 §1). */
export function NoAccessState() {
  const translate = useTranslations('common.noAccess');

  return (
    <FullPageState
      symbol={<Image src="/states/lock.svg" alt="" loading="eager" width={150} height={120} />}
      title={translate('title')}
      description={translate('description')}
      actions={
        <Link href={routes.home()} className={buttonVariants({ variant: 'secondary' })}>
          {translate('back')}
        </Link>
      }
    />
  );
}
