import Image from 'next/image';
import Link from 'next/link';
import { useTranslations } from 'next-intl';

import { buttonVariants } from '@/components/ui/button';
import { FullPageState } from '@/shared/components/FullPageState';
import { routes } from '@/shared/constants/routes';

export function PasswordChanged() {
  const translate = useTranslations('auth.forgotPassword.done');

  return (
    <main>
      <FullPageState
        symbol={<Image src="/states/done.svg" alt="" loading="eager" width={150} height={120} />}
        title={translate('title')}
        description={translate('description')}
        actions={
          <Link href={routes.signIn()} className={buttonVariants()}>
            {translate('signIn')}
          </Link>
        }
      />
    </main>
  );
}
